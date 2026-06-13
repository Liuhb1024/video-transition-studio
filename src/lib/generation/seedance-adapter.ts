import { dmxFetch, downloadToFile } from "@/lib/dmx/client";
import { formatDmxError } from "@/lib/dmx/errors";
import { stripVideoAudio } from "@/lib/media/video-audio";
import { storagePathToUrl } from "@/lib/media/base64";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { getStorageForUser } from "@/lib/storage";
import {
  clampSeedanceDuration,
  normalizeSeedanceRatio,
  normalizeSeedanceResolution,
  resolveGenerateAudio
} from "@/lib/models/seedance-video";
import path from "node:path";
import os from "node:os";
import { rm } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import type { AdapterResult, GenerateRequest, ModelAdapter } from "./types";

export type VideoFrameMode = "first" | "last" | "both";

export function resolveVideoFrameMode(value: unknown): VideoFrameMode {
  if (value === "first" || value === "last" || value === "both") return value;
  return "both";
}

type SeedanceSubmitResponse = { id: string };
type SeedanceQueryResponse = {
  output?: Array<{ content?: Array<{ text?: string }> }>;
};
type ParsedSeedanceOutput = {
  status?: "queued" | "running" | "succeeded" | "failed" | "expired";
  content?: { video_url?: string };
  error?: string | { code?: string; message?: string };
};

function parseSeedanceError(error: ParsedSeedanceOutput["error"]) {
  if (!error) return undefined;
  if (typeof error === "string") return formatDmxError({ error: { message: error } });
  return formatDmxError({ error });
}

export function buildSeedancePayload(
  modelId: string,
  request: GenerateRequest,
  firstFrameUrl: string | null,
  lastFrameUrl: string | null
) {
  const mode = resolveVideoFrameMode(request.params.video_mode);
  const input: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string }; role: "first_frame" | "last_frame" }
  > = [{ type: "text", text: request.promptText }];

  if (mode !== "last" && firstFrameUrl) {
    input.push({ type: "image_url", image_url: { url: firstFrameUrl }, role: "first_frame" });
  }
  if (mode !== "first" && lastFrameUrl) {
    input.push({ type: "image_url", image_url: { url: lastFrameUrl }, role: "last_frame" });
  }

  const hasFrameInput = input.length > 1;

  return {
    model: modelId,
    input,
    duration: clampSeedanceDuration(request.params.duration),
    resolution: normalizeSeedanceResolution(modelId, request.params.resolution),
    ratio: hasFrameInput ? normalizeSeedanceRatio(request.params.ratio ?? "adaptive") : normalizeSeedanceRatio(request.params.ratio),
    generate_audio: resolveGenerateAudio(request.params),
    seed: Number(request.params.seed ?? -1),
    watermark: Boolean(request.params.watermark ?? false),
    return_last_frame: Boolean(request.params.return_last_frame ?? false),
    execution_expires_after: Number(request.params.execution_expires_after ?? 172800)
  };
}

export function validateSeedancePayload(payload: ReturnType<typeof buildSeedancePayload>) {
  const text = payload.input[0];
  if (text?.type !== "text" || typeof text.text !== "string" || text.text.length === 0) {
    throw new Error("Seedance input[0] 必须是非空文本");
  }
  if (payload.input.length < 2) throw new Error("Seedance 至少需要一张参考帧");
  for (const item of payload.input.slice(1)) {
    if (item.type !== "image_url" || !item.image_url?.url) throw new Error("Seedance 图片输入无效");
  }
  return true;
}

export class SeedanceAdapter implements ModelAdapter {
  id: string;
  private modelId: string;

  constructor(modelId: string) {
    this.modelId = modelId;
    this.id = modelId;
  }

  async submitTask(taskId: string, request: GenerateRequest): Promise<AdapterResult> {
    const mode = resolveVideoFrameMode(request.params.video_mode);
    const task = await prisma.generationTask.findUniqueOrThrow({
      where: { id: taskId },
      include: { framePair: { include: { firstFrame: true, lastFrame: true } } }
    });
    if (!task.framePair) throw new Error("Seedance 生成需要帧对");

    const mergedParams = {
      ...((task.parameters ?? {}) as Record<string, unknown>),
      ...request.params
    };
    const requestWithParams = { ...request, params: mergedParams };

    const firstFrameUrl =
      mode !== "last" ? await storagePathToUrl(task.framePair.firstFrame.storagePath, request.userId) : null;
    const lastFrameUrl =
      mode !== "first" ? await storagePathToUrl(task.framePair.lastFrame.storagePath, request.userId) : null;

    if (mode === "first" && !firstFrameUrl) throw new Error("首帧生视频缺少首帧素材");
    if (mode === "last" && !lastFrameUrl) throw new Error("尾帧生视频缺少尾帧素材");
    if (mode === "both" && (!firstFrameUrl || !lastFrameUrl)) throw new Error("首尾帧生视频缺少素材");

    const payload = buildSeedancePayload(this.modelId, requestWithParams, firstFrameUrl, lastFrameUrl);
    validateSeedancePayload(payload);

    if (process.env.DMXAPI_DRY_RUN === "true" || process.env.SEEDANCE_DRY_RUN === "true") {
      console.info("[Seedance dry-run request]", JSON.stringify(payload, null, 2));
      throw new Error("余额不足，请充值。Seedance dry-run 请求体已按文档结构校验，未实际发起请求。");
    }

    const submit = await dmxFetch<SeedanceSubmitResponse>("/responses", {
      method: "POST",
      authMode: "raw",
      userId: request.userId,
      body: JSON.stringify(payload)
    });

    await prisma.generationTask.update({
      where: { id: taskId },
      data: { externalTaskId: submit.id, progress: 15 }
    });

    const deadline = Date.now() + 8 * 60 * 1000;
    let lastStatus = "queued";
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      const query = await dmxFetch<SeedanceQueryResponse>("/responses", {
        method: "POST",
        authMode: "bearer",
        userId: request.userId,
        body: JSON.stringify({ model: "seedance-2-0-get", input: submit.id })
      });
      const text = query.output?.[0]?.content?.[0]?.text;
      const parsed = text ? (JSON.parse(text) as ParsedSeedanceOutput) : {};
      lastStatus = parsed.status ?? lastStatus;

      await prisma.generationTask.update({
        where: { id: taskId },
        data: { progress: lastStatus === "running" ? 50 : 25 }
      });

      if (lastStatus === "succeeded" && parsed.content?.video_url) {
        const storage = await getStorageForUser(request.userId);
        const videoPath = await buildObjectKeyForUser(request.userId, ["generated", request.projectId, `${taskId}.seedance.mp4`]);
        const tempDir = path.join(os.tmpdir(), "vts-seedance", taskId);
        const tempVideo = path.join(tempDir, `${taskId}.mp4`);
        await downloadToFile(parsed.content.video_url, tempVideo);
        let uploadPath = tempVideo;
        if (!resolveGenerateAudio(mergedParams)) {
          const silentPath = path.join(tempDir, `${taskId}.silent.mp4`);
          await stripVideoAudio(tempVideo, silentPath);
          uploadPath = silentPath;
        }
        await storage.putFromPath(videoPath, uploadPath, "video/mp4");
        await rm(tempDir, { recursive: true, force: true });
        return { videoPath, durationMs: payload.duration * 1000, width: 720, height: 1280 };
      }

      if (lastStatus === "failed" || lastStatus === "expired") {
        throw new Error(parseSeedanceError(parsed.error) ?? `Seedance 任务 ${lastStatus}`);
      }
    }

    throw new Error("Seedance 生成超时");
  }
}
