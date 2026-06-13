import path from "node:path";
import os from "node:os";
import { rm } from "node:fs/promises";
import { dmxFetch, downloadToFile } from "@/lib/dmx/client";
import { storagePathToUrl } from "@/lib/media/base64";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { getStorageForUser } from "@/lib/storage";
import { clampVideoDuration, normalizeVideoParam } from "@/lib/models/video-capabilities";
import { resolveGenerateAudio } from "@/lib/models/seedance-video";
import { prisma } from "@/lib/prisma";
import { extractKlingSubmitTaskId, pollKlingTask } from "./dmx-video-poll";
import { resolveVideoFrameMode, type VideoFrameMode } from "./seedance-adapter";
import type { AdapterResult, GenerateRequest, ModelAdapter } from "./types";

function buildKlingPayload(
  request: GenerateRequest,
  mode: VideoFrameMode,
  firstFrameUrl: string | null,
  lastFrameUrl: string | null
) {
  const params = request.params;
  const quality = normalizeVideoParam("kling-v3", params.quality_mode ?? params.resolution);
  const duration = clampVideoDuration("kling-v3", params.duration);
  const payload: Record<string, unknown> = {
    model: "kling-v3",
    input: request.promptText,
    mode: quality,
    duration: String(duration),
    sound: resolveGenerateAudio(params) ? "on" : "off",
    cfg_scale: Number(params.cfg_scale ?? 0.5),
    negative_prompt: String(params.negative_prompt ?? "模糊, 变形, 闪烁, 水印, 文字"),
    watermark_info: { enabled: false }
  };

  if (mode === "first" && firstFrameUrl) payload.image = firstFrameUrl;
  else if (mode === "last" && lastFrameUrl) payload.image_tail = lastFrameUrl;
  else {
    if (firstFrameUrl) payload.image = firstFrameUrl;
    if (lastFrameUrl) payload.image_tail = lastFrameUrl;
  }

  return payload;
}

export class KlingV3Adapter implements ModelAdapter {
  id = "kling-v3";

  async submitTask(taskId: string, request: GenerateRequest): Promise<AdapterResult> {
    const mode = resolveVideoFrameMode(request.params.video_mode);
    const task = await prisma.generationTask.findUniqueOrThrow({
      where: { id: taskId },
      include: { framePair: { include: { firstFrame: true, lastFrame: true } } }
    });
    if (!task.framePair) throw new Error("Kling 生成需要帧对");

    const firstFrameUrl = mode !== "last" ? await storagePathToUrl(task.framePair.firstFrame.storagePath, request.userId) : null;
    const lastFrameUrl = mode !== "first" ? await storagePathToUrl(task.framePair.lastFrame.storagePath, request.userId) : null;
    if (mode === "first" && !firstFrameUrl) throw new Error("首帧生视频缺少首帧素材");
    if (mode === "last" && !lastFrameUrl) throw new Error("尾帧生视频缺少尾帧素材");
    if (mode === "both" && (!firstFrameUrl || !lastFrameUrl)) throw new Error("首尾帧生视频缺少素材");

    const payload = buildKlingPayload(request, mode, firstFrameUrl, lastFrameUrl);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      console.info("[Kling dry-run]", JSON.stringify(payload, null, 2));
      throw new Error("Kling dry-run：未实际请求");
    }

    const submit = await dmxFetch<{ output?: Array<{ content?: Array<{ text?: string }> }> }>("/responses", {
      method: "POST",
      authMode: "raw",
      userId: request.userId,
      body: JSON.stringify(payload)
    });
    const externalTaskId = extractKlingSubmitTaskId(submit);
    await prisma.generationTask.update({ where: { id: taskId }, data: { externalTaskId, progress: 15 } });

    const polled = await pollKlingTask(externalTaskId, async (progress) => {
      await prisma.generationTask.update({ where: { id: taskId }, data: { progress } });
    }, request.userId);

    const storage = await getStorageForUser(request.userId);
    const videoPath = await buildObjectKeyForUser(request.userId, ["generated", request.projectId, `${taskId}.kling.mp4`]);
    const tempDir = path.join(os.tmpdir(), "vts-kling", taskId);
    const tempVideo = path.join(tempDir, `${taskId}.mp4`);
    await downloadToFile(polled.videoUrl, tempVideo);
    await storage.putFromPath(videoPath, tempVideo, "video/mp4");
    await rm(tempDir, { recursive: true, force: true });

    const durationMs = Math.round((polled.durationSec ?? Number(payload.duration)) * 1000);
    return { videoPath, durationMs, width: 720, height: 1280 };
  }
}
