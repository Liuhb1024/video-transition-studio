import { formatDmxError } from "@/lib/dmx/errors";
import { resolveDmxConfig } from "@/lib/integrations/user-config";

export type DmxAuthMode = "raw" | "bearer";

export function getDmxConfig() {
  const apiKey = process.env.DMXAPI_KEY;
  const baseUrl = process.env.DMXAPI_BASE_URL ?? "https://www.dmxapi.cn/v1";
  if (!apiKey) {
    throw new Error("未配置 DMXAPI_KEY");
  }
  return { apiKey, baseUrl };
}

function allowInsecureTlsForLocalDev() {
  if (process.env.DMXAPI_INSECURE_TLS === "true" && process.env.NODE_ENV !== "production") {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  }
}

async function resolveConfig(userId?: string) {
  return userId ? resolveDmxConfig(userId) : getDmxConfig();
}

export async function dmxFetch<T>(
  path: string,
  init: RequestInit & { authMode?: DmxAuthMode; userId?: string } = {}
) {
  allowInsecureTlsForLocalDev();
  const { userId, authMode, ...requestInit } = init;
  const { apiKey, baseUrl } = await resolveConfig(userId);
  const headers = new Headers(requestInit.headers);
  if (!(requestInit.body instanceof FormData)) {
    headers.set("Content-Type", headers.get("Content-Type") ?? "application/json");
  }
  headers.set("Authorization", authMode === "raw" ? apiKey : `Bearer ${apiKey}`);

  const response = await fetch(`${baseUrl}${path}`, { ...requestInit, headers });
  const text = await response.text();
  let payload: unknown = text;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }

  if (!response.ok) {
    throw new Error(formatDmxError(payload));
  }

  return payload as T;
}

export async function dmxGoogleFetch<T>(path: string, init: RequestInit & { userId?: string } = {}) {
  allowInsecureTlsForLocalDev();
  const { userId, ...requestInit } = init;
  const { apiKey, baseUrl } = await resolveConfig(userId);
  const headers = new Headers(requestInit.headers);
  headers.set("Content-Type", headers.get("Content-Type") ?? "application/json");
  headers.set("x-goog-api-key", apiKey);
  const googleBaseUrl = baseUrl.replace(/\/v1$/, "/v1beta");

  const response = await fetch(`${googleBaseUrl}${path}`, { ...requestInit, headers });
  const text = await response.text();
  let payload: unknown = text;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }

  if (!response.ok) {
    throw new Error(`Gemini 请求失败：${formatDmxError(payload)}`);
  }

  return payload as T;
}

export async function downloadToFile(url: string, filePath: string) {
  allowInsecureTlsForLocalDev();
  const { mkdir, writeFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const response = await fetch(url);
  if (!response.ok) throw new Error(`下载媒体失败 (${response.status})`);
  await mkdir(path.dirname(filePath), { recursive: true });
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(filePath, buffer);
  return buffer.length;
}
