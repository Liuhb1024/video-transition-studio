import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { ensureLocalFile, getStorageForUser } from "@/lib/storage";
import { prisma } from "@/lib/prisma";

const execFileAsync = promisify(execFile);

export async function hasFfmpeg() {
  try {
    await execFileAsync("ffmpeg", ["-version"]);
    return true;
  } catch {
    return false;
  }
}

export async function runExportJob(exportJobId: string) {
  const exportJob = await prisma.exportJob.findUnique({
    where: { id: exportJobId },
    include: {
      project: { select: { userId: true } },
      timeline: { include: { clips: { include: { result: true }, orderBy: { sortOrder: "asc" } } } }
    }
  });
  if (!exportJob) throw new Error("Export job not found");
  if (!(await hasFfmpeg())) throw new Error("FFmpeg is not installed");

  const clips = exportJob.timeline.clips.filter((clip) => clip.result?.videoPath);
  if (clips.length === 0) throw new Error("时间线上没有可导出的视频片段");

  const tempDir = path.join(os.tmpdir(), "vts-export", exportJob.id);
  await mkdir(tempDir, { recursive: true });
  const userId = exportJob.project.userId;
  const localPaths = await Promise.all(clips.map((clip) => ensureLocalFile(clip.result!.videoPath!, userId)));
  const listPath = path.join(tempDir, `${exportJob.id}.txt`);
  const tempOutput = path.join(tempDir, `${exportJob.id}.mp4`);
  await writeFile(listPath, localPaths.map((filePath) => `file '${filePath.replace(/'/g, "'\\''")}'`).join("\n"));

  await prisma.exportJob.update({ where: { id: exportJob.id }, data: { status: "PROCESSING", progress: 20 } });
  await execFileAsync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", tempOutput]);

  const storage = await getStorageForUser(userId);
  const outputPath = await buildObjectKeyForUser(userId, ["exports", exportJob.projectId, `${exportJob.id}.mp4`]);
  await storage.putFromPath(outputPath, tempOutput, "video/mp4");
  await rm(tempDir, { recursive: true, force: true });

  await prisma.exportJob.update({
    where: { id: exportJob.id },
    data: { status: "COMPLETED", progress: 100, outputPath, completedAt: new Date() }
  });
}
