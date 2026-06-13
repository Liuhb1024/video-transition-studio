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
import { extractViduSubmitTaskId, pollViduTask } from "./dmx-video-poll";
import { resolveVideoFrameMode, type VideoFrameMode } from "./seedance-adapter";
import type { AdapterResult, GenerateRequest, ModelAdapter } from "./types";

function buildViduPayload(
  request: GenerateRequest,
  mode: VideoFrameMode,
  firstFrameUrl: string | null,
  lastFrameUrl: string | null
) {
  const params = request.params;
  const resolution = normalizeVideoParam("viduq3-pro", params.resolution);
  const duration = clampVideoDuration("viduq3-pro", params.duration);
  const withAudio = resolveGenerateAudio(params);

  if (mode === "both" && firstFrameUrl && lastFrameUrl) {
    return {
      model: "viduq3-pro",
      input: [firstFrameUrl, lastFrameUrl],
      prompt: request.promptText,
      duration,
      resolution,
      audio: withAudio,
      watermark: false,
      is_rec: false
    };
  }

  const imageUrl = mode === "last" ? lastFrameUrl : firstFrameUrl;
  if (!imageUrl) throw new Error("Vidu 缺少参考帧");

  return {
    model: "viduq3-pro",
    images: [imageUrl],
    input: request.promptText,
    duration,
    resolution,
    audio: withAudio,
    watermark: false,
    is_rec: false
  };
}

export class ViduQ3ProAdapter implements ModelAdapter {
  id = "viduq3-pro";

  async submitTask(taskId: string, request: GenerateRequest): Promise<AdapterResult> {
    const mode = resolveVideoFrameMode(request.params.video_mode);
    const task = await prisma.generationTask.findUniqueOrThrow({
      where: { id: taskId },
      include: { framePair: { include: { firstFrame: true, lastFrame: true } } }
    });
    if (!task.framePair) throw new Error("Vidu 生成需要帧对");

    const firstFrameUrl = mode !== "last" ? await storagePathToUrl(task.framePair.firstFrame.storagePath, request.userId) : null;
    const lastFrameUrl = mode !== "first" ? await storagePathToUrl(task.framePair.lastFrame.storagePath, request.userId) : null;
    if (mode === "first" && !firstFrameUrl) throw new Error("首帧生视频缺少首帧素材");
    if (mode === "last" && !lastFrameUrl) throw new Error("尾帧生视频缺少尾帧素材");
    if (mode === "both" && (!firstFrameUrl || !lastFrameUrl)) throw new Error("首尾帧生视频缺少素材");

    const payload = buildViduPayload(request, mode, firstFrameUrl, lastFrameUrl);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      console.info("[Vidu dry-run]", JSON.stringify(payload, null, 2));
      throw new Error("Vidu dry-run：未实际请求");
    }

    const submit = await dmxFetch<Record<string, unknown>>("/responses", {
      method: "POST",
      authMode: "raw",
      userId: request.userId,
      body: JSON.stringify(payload)
    });
    const externalTaskId = extractViduSubmitTaskId(submit);
    await prisma.generationTask.update({ where: { id: taskId }, data: { externalTaskId, progress: 15 } });

    const polled = await pollViduTask(externalTaskId, async (progress) => {
      await prisma.generationTask.update({ where: { id: taskId }, data: { progress } });
    }, request.userId);

    const storage = await getStorageForUser(request.userId);
    const videoPath = await buildObjectKeyForUser(request.userId, ["generated", request.projectId, `${taskId}.vidu.mp4`]);
    const tempDir = path.join(os.tmpdir(), "vts-vidu", taskId);
    const tempVideo = path.join(tempDir, `${taskId}.mp4`);
    await downloadToFile(polled.videoUrl, tempVideo);
    await storage.putFromPath(videoPath, tempVideo, "video/mp4");
    await rm(tempDir, { recursive: true, force: true });

    const durationMs = Math.round((polled.durationSec ?? Number(payload.duration)) * 1000);
    return { videoPath, durationMs, width: 720, height: 1280 };
  }
}
