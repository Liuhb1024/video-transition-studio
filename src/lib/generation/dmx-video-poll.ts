import { resolveDmxConfig } from "@/lib/integrations/user-config";
import { dmxFetch } from "@/lib/dmx/client";
import { formatDmxError } from "@/lib/dmx/errors";

type DmxOutputEnvelope = {
  output?: Array<{ content?: Array<{ text?: string }> }>;
  request_id?: string;
};

function parseOutputText(payload: DmxOutputEnvelope) {
  const text = payload.output?.[0]?.content?.[0]?.text;
  if (!text) return null;
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { raw: text } as Record<string, unknown>;
  }
}

export function extractKlingSubmitTaskId(payload: DmxOutputEnvelope) {
  const parsed = parseOutputText(payload);
  const taskId = parsed?.taskId ?? parsed?.task_id;
  if (typeof taskId === "string" && taskId.length > 0) return taskId;
  if (typeof payload.request_id === "string" && payload.request_id.length > 0) return payload.request_id;
  throw new Error("Kling 提交未返回 taskId");
}

type KlingPollBody = {
  code?: number;
  message?: string;
  data?: {
    task_status?: string;
    task_result?: { videos?: Array<{ url?: string; duration?: string }> };
  };
};

export function extractKlingVideo(payload: DmxOutputEnvelope) {
  const parsed = parseOutputText(payload) as KlingPollBody | null;
  const status = parsed?.data?.task_status;
  const video = parsed?.data?.task_result?.videos?.[0];
  return {
    status,
    videoUrl: video?.url,
    durationSec: video?.duration ? Number(video.duration) : undefined,
    message: parsed?.message
  };
}

export function extractViduSubmitTaskId(payload: Record<string, unknown>) {
  const taskId = payload.task_id ?? payload.taskId;
  if (typeof taskId === "string" && taskId.length > 0) return taskId;
  throw new Error("Vidu 提交未返回 task_id");
}

const VIDU_VIDEO_URL_RE = /视频URL:\s*(https?:\/\/\S+)/;

export function extractViduVideoUrlFromStream(text: string) {
  const match = text.match(VIDU_VIDEO_URL_RE);
  return match?.[1] ?? null;
}

export async function pollKlingTask(
  taskId: string,
  onTick?: (progress: number) => Promise<void> | void,
  userId?: string
) {
  const deadline = Date.now() + 10 * 60 * 1000;
  let progress = 20;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    const query = await dmxFetch<DmxOutputEnvelope>("/responses", {
      method: "POST",
      authMode: "raw",
      userId,
      body: JSON.stringify({ model: "kling-v3-get-all", input: taskId })
    });
    const result = extractKlingVideo(query);
    if (result.status === "succeed" && result.videoUrl) {
      return { videoUrl: result.videoUrl, durationSec: result.durationSec ?? 5 };
    }
    if (result.status === "failed") {
      throw new Error(result.message ?? "Kling 生成失败");
    }
    progress = Math.min(85, progress + 8);
    await onTick?.(progress);
  }
  throw new Error("Kling 生成超时");
}

export async function pollViduTask(
  taskId: string,
  onTick?: (progress: number) => Promise<void> | void,
  userId?: string
) {
  const { apiKey, baseUrl } = await resolveDmxConfig(userId);
  const deadline = Date.now() + 10 * 60 * 1000;
  let accumulated = "";
  let progress = 20;

  while (Date.now() < deadline) {
    const response = await fetch(`${baseUrl}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey
      },
      body: JSON.stringify({ model: "vidu-get", input: taskId, stream: true })
    });
    const text = await response.text();
    let payload: unknown;
    try {
      payload = text ? JSON.parse(text) : {};
    } catch {
      payload = { error: { message: text.slice(0, 200) || "Vidu 请求失败" } };
    }
    if (!response.ok) throw new Error(formatDmxError(payload));

    accumulated += text;
    const videoUrl = extractViduVideoUrlFromStream(accumulated);
    if (videoUrl) return { videoUrl, durationSec: 5 };

    if (accumulated.includes("任务失败") || accumulated.includes("failed")) {
      throw new Error("Vidu 生成失败");
    }

    progress = Math.min(85, progress + 10);
    await onTick?.(progress);
    await new Promise((resolve) => setTimeout(resolve, 8000));
  }

  throw new Error("Vidu 生成超时");
}
