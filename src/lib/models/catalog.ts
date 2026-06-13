import { MODEL_SLUGS } from "./catalog-slugs";
import { videoParamOptions } from "./video-capabilities";

export { MODEL_SLUGS };

export function videoResolutionOptions(modelSlug: string) {
  return videoParamOptions(modelSlug);
}

export function pickVideoUnitCost(
  defaultParams: Record<string, unknown> | null | undefined,
  resolution: string,
  hasFrameInput: boolean,
  options?: { withAudio?: boolean; family?: string }
) {
  const pricing = defaultParams?.pricing as Record<string, number> | undefined;
  if (!pricing) return null;
  if (options?.family === "kling") {
    const mode = resolution;
    if (mode === "4k") return pricing["4k"] ?? 3;
    const key = `${mode}_${options.withAudio ? "audio" : "silent"}`;
    return pricing[key] ?? null;
  }
  if (options?.family === "vidu") {
    return pricing[resolution] ?? null;
  }
  const key = hasFrameInput ? `${resolution}_with_input` : resolution;
  return pricing[key] ?? pricing[resolution] ?? null;
}

export { getVideoModelCapabilities } from "./video-capabilities";
