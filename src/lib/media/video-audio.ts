import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function stripVideoAudio(inputPath: string, outputPath: string) {
  try {
    await execFileAsync("ffmpeg", ["-y", "-i", inputPath, "-an", "-c:v", "copy", outputPath]);
  } catch {
    await execFileAsync("ffmpeg", ["-y", "-i", inputPath, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", outputPath]);
  }
}
