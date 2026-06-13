import path from "node:path";
import sharp from "sharp";
import { dmxFetch, dmxGoogleFetch } from "@/lib/dmx/client";
import { fileToDataUrl } from "@/lib/media/base64";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { getStorageForUser, readStorageBuffer } from "@/lib/storage";
import { modePromptPrefix } from "@/lib/models/image-capabilities";
import { normalizeAspectRatio, ratioToGeminiAspectRatio, ratioToGptSize } from "@/lib/models/aspect-ratio";
import type { ImageAdapter, ImageEditRequest, ImageEditResult } from "./types";

type DmxResponse = {
  data?: Array<{ url?: string; b64_json?: string }>;
  output?: Array<{ image_url?: { url?: string }; content?: Array<{ text?: string }> }>;
};
type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ inlineData?: { data?: string; mimeType?: string }; text?: string }>;
    };
  }>;
};

function extractImageUrl(response: DmxResponse) {
  const direct = response.data?.[0]?.url;
  if (direct) return direct;
  const outputImage = response.output?.[0]?.image_url?.url;
  if (outputImage) return outputImage;
  const text = response.output?.[0]?.content?.[0]?.text;
  if (!text) return undefined;
  try {
    const parsed = JSON.parse(text);
    if (parsed.url || parsed.image_url) return parsed.url ?? parsed.image_url;
  } catch {
    // Some models return markdown: ![Image](https://...)
  }
  return text.match(/https?:\/\/[^\s)]+/)?.[0];
}

async function outputKey(request: ImageEditRequest, suffix: string) {
  return buildObjectKeyForUser(request.userId, ["edited", request.userId, `${crypto.randomUUID()}.${suffix}`]);
}

async function createResult(key: string, buffer: Buffer, mimeType: string): Promise<ImageEditResult> {
  const metadata = await sharp(buffer).metadata();
  return {
    storagePath: key,
    mimeType,
    sizeBytes: buffer.length,
    width: metadata.width,
    height: metadata.height
  };
}

async function saveBuffer(request: ImageEditRequest, key: string, buffer: Buffer, mimeType: string) {
  const storage = await getStorageForUser(request.userId);
  await storage.put(key, buffer, mimeType);
  return createResult(key, buffer, mimeType);
}

class DryRunImageAdapter implements ImageAdapter {
  id = "dry-run-image";
  async edit(request: ImageEditRequest) {
    const storage = await getStorageForUser(request.userId);
    const target = await outputKey(request, "png");
    const buffer = await readStorageBuffer(request.assetPaths[0], request.userId);
    await storage.put(target, buffer, "image/png");
    return createResult(target, buffer, "image/png");
  }
}

export class SeedreamImageAdapter implements ImageAdapter {
  id: string;

  constructor(modelId = "doubao-seedream-5.0-lite") {
    this.id = modelId;
  }

  async edit(request: ImageEditRequest) {
    if (process.env.DMXAPI_DRY_RUN === "true") return new DryRunImageAdapter().edit(request);
    const ratio = normalizeAspectRatio(request.aspectRatio);
    const images = await Promise.all(request.assetPaths.map((p) => fileToDataUrl(p, request.userId)));
    const prompt = `${modePromptPrefix(request.mode)}${request.prompt}\n输出画面比例：${ratio}`;
    const response = await dmxFetch<DmxResponse>("/responses", {
      method: "POST",
      authMode: "raw",
      userId: request.userId,
      body: JSON.stringify({
        model: this.id,
        input: prompt,
        image: request.mode === "fusion" ? images : images[0],
        size: "2K",
        watermark: false
      })
    });
    const url = extractImageUrl(response);
    if (!url) throw new Error("Seedream 未返回图片地址");
    const target = await outputKey(request, "png");
    const storage = await getStorageForUser(request.userId);
    await storage.putFromUrl(target, url, "image/png");
    const buffer = await storage.getBuffer(target);
    return createResult(target, buffer, "image/png");
  }
}

export class GeminiImageAdapter implements ImageAdapter {
  id = "gemini-3.1-flash-image";
  async edit(request: ImageEditRequest) {
    if (process.env.DMXAPI_DRY_RUN === "true") return new DryRunImageAdapter().edit(request);
    const ratio = normalizeAspectRatio(request.aspectRatio);
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: `${modePromptPrefix(request.mode)}${request.prompt}\n输出画面比例：${ratio}` }
    ];
    for (const assetPath of request.assetPaths) {
      const dataUrl = await fileToDataUrl(assetPath, request.userId);
      const [, mimeType, data] = dataUrl.match(/^data:(.*?);base64,(.*)$/) ?? [];
      if (!mimeType || !data) throw new Error("图片 Data URL 无效");
      parts.push({ inlineData: { mimeType, data } });
    }
    const response = await dmxGoogleFetch<GeminiResponse>(`/models/${this.id}:generateContent`, {
      method: "POST",
      userId: request.userId,
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ["IMAGE"],
          imageConfig: {
            imageSize: "1K",
            aspectRatio: ratioToGeminiAspectRatio(ratio)
          }
        }
      })
    });
    const inline = response.candidates?.[0]?.content?.parts?.find((part) => part.inlineData?.data)?.inlineData;
    if (!inline?.data) throw new Error("Gemini 未返回内联图片数据");
    const mimeType = inline.mimeType?.includes("jpeg") ? "image/jpeg" : "image/png";
    const target = await outputKey(request, mimeType.includes("jpeg") ? "jpg" : "png");
    const buffer = Buffer.from(inline.data, "base64");
    return saveBuffer(request, target, buffer, mimeType);
  }
}

export class GptImageAdapter implements ImageAdapter {
  id: string;

  constructor(modelId = "gpt-image-2-03") {
    this.id = modelId;
  }

  async edit(request: ImageEditRequest) {
    if (process.env.DMXAPI_DRY_RUN === "true") return new DryRunImageAdapter().edit(request);
    const ratio = normalizeAspectRatio(request.aspectRatio);
    const form = new FormData();
    form.set("model", this.id);
    form.set("prompt", `${modePromptPrefix(request.mode)}${request.prompt}`);
    form.set("size", ratioToGptSize(ratio));
    form.set("quality", "low");
    form.set("n", "1");
    const buffer = await readStorageBuffer(request.assetPaths[0], request.userId);
    form.append("image", new Blob([Uint8Array.from(buffer)]), path.basename(request.assetPaths[0]));
    const response = await dmxFetch<DmxResponse>("/images/edits", {
      method: "POST",
      authMode: "bearer",
      userId: request.userId,
      body: form
    });
    const url = response.data?.[0]?.url;
    const b64 = response.data?.[0]?.b64_json;
    const target = await outputKey(request, "png");
    const storage = await getStorageForUser(request.userId);
    if (url) {
      await storage.putFromUrl(target, url, "image/png");
      const saved = await storage.getBuffer(target);
      return createResult(target, saved, "image/png");
    }
    if (b64) {
      return saveBuffer(request, target, Buffer.from(b64, "base64"), "image/png");
    }
    throw new Error("GPT Image 未返回图片数据");
  }
}

export function createImageAdapter(modelSlug: string, modelId?: string | null): ImageAdapter {
  if (modelSlug === "gemini-3-1-flash-image") return new GeminiImageAdapter();
  if (modelSlug === "gpt-image-2-03") return new GptImageAdapter(modelId ?? "gpt-image-2-03");
  return new SeedreamImageAdapter(modelId ?? "doubao-seedream-5.0-lite");
}
