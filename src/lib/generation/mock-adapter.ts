import path from "node:path";
import { mkdir, rm } from "node:fs/promises";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AdapterResult, GenerateRequest, ModelAdapter } from "./types";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { getStorageForUser } from "@/lib/storage";

const execFileAsync = promisify(execFile);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldFail(taskId: string) {
  let hash = 0;
  for (const char of taskId) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash % 10 === 0;
}

export class MockAdapter implements ModelAdapter {
  id = "mock-provider";

  async submitTask(taskId: string, request: GenerateRequest): Promise<AdapterResult> {
    await delay(3000 + (taskId.charCodeAt(0) % 6) * 800);

    if (shouldFail(taskId)) {
      throw new Error("Mock provider failed this generation attempt");
    }

    const tempDir = path.join(os.tmpdir(), "vts-mock", taskId);
    await mkdir(tempDir, { recursive: true });

    const tempVideo = path.join(tempDir, `${taskId}.mp4`);
    const tempThumb = path.join(tempDir, `${taskId}.thumb.webp`);
    const safeText = request.promptText.replace(/[^\w\s.,:-]/g, "").slice(0, 80) || "Mock transition";

    await execFileAsync("ffmpeg", [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=0x123d3a:s=720x1280:d=4:r=24",
      "-vf",
      `drawtext=text='${safeText.replace(/'/g, "")}':fontcolor=white:fontsize=34:x=48:y=120:box=1:boxcolor=black@0.35:boxborderw=16`,
      "-pix_fmt",
      "yuv420p",
      tempVideo
    ]);

    await execFileAsync("ffmpeg", ["-y", "-i", tempVideo, "-frames:v", "1", "-vf", "scale=360:-1", tempThumb]);

    const storage = await getStorageForUser(request.userId);
    const videoPath = await buildObjectKeyForUser(request.userId, ["generated", request.projectId, `${taskId}.mp4`]);
    const thumbnailPath = await buildObjectKeyForUser(request.userId, ["generated", request.projectId, `${taskId}.thumb.webp`]);
    await storage.putFromPath(videoPath, tempVideo, "video/mp4");
    await storage.putFromPath(thumbnailPath, tempThumb, "image/webp");
    await rm(tempDir, { recursive: true, force: true });

    return {
      videoPath,
      thumbnailPath,
      durationMs: 4000,
      width: 720,
      height: 1280
    };
  }
}
