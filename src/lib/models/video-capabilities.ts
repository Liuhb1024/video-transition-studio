import { MODEL_SLUGS } from "./catalog-slugs";

export type VideoModelFamily = "seedance" | "kling" | "vidu";

export type VideoParamOption = { value: string; label: string };

export type VideoModelCapabilities = {
  family: VideoModelFamily;
  durations: { min: number; max: number; default: number };
  paramKind: "resolution" | "quality";
  paramOptions: readonly VideoParamOption[];
  defaultParam: string;
  supportsAspectRatio: boolean;
  supportsAudio: boolean;
  labelParam: string;
};

const KLING_QUALITY: readonly VideoParamOption[] = [
  { value: "std", label: "标准 std" },
  { value: "pro", label: "专家 pro" },
  { value: "4k", label: "4K" }
];

const VIDU_RESOLUTIONS: readonly VideoParamOption[] = [
  { value: "540p", label: "540p" },
  { value: "720p", label: "720p" },
  { value: "1080p", label: "1080p" }
];

const SEEDANCE_RESOLUTIONS: readonly VideoParamOption[] = [
  { value: "480p", label: "480p" },
  { value: "720p", label: "720p" },
  { value: "1080p", label: "1080p" }
];

const CAPS: Record<string, VideoModelCapabilities> = {
  [MODEL_SLUGS.seedanceStandard]: {
    family: "seedance",
    durations: { min: 4, max: 15, default: 5 },
    paramKind: "resolution",
    paramOptions: SEEDANCE_RESOLUTIONS,
    defaultParam: "720p",
    supportsAspectRatio: true,
    supportsAudio: true,
    labelParam: "分辨率"
  },
  [MODEL_SLUGS.seedanceFast]: {
    family: "seedance",
    durations: { min: 4, max: 15, default: 5 },
    paramKind: "resolution",
    paramOptions: [{ value: "480p", label: "480p" }, { value: "720p", label: "720p" }],
    defaultParam: "720p",
    supportsAspectRatio: true,
    supportsAudio: true,
    labelParam: "分辨率"
  },
  [MODEL_SLUGS.klingV3]: {
    family: "kling",
    durations: { min: 3, max: 15, default: 5 },
    paramKind: "quality",
    paramOptions: KLING_QUALITY,
    defaultParam: "pro",
    supportsAspectRatio: false,
    supportsAudio: true,
    labelParam: "画质模式"
  },
  [MODEL_SLUGS.viduQ3Pro]: {
    family: "vidu",
    durations: { min: 1, max: 16, default: 5 },
    paramKind: "resolution",
    paramOptions: VIDU_RESOLUTIONS,
    defaultParam: "720p",
    supportsAspectRatio: false,
    supportsAudio: true,
    labelParam: "分辨率"
  }
};

const FALLBACK = CAPS[MODEL_SLUGS.seedanceStandard];

export function getVideoModelCapabilities(modelSlug: string): VideoModelCapabilities {
  return CAPS[modelSlug] ?? FALLBACK;
}

export function clampVideoDuration(modelSlug: string, value: unknown) {
  const { min, max, default: fallback } = getVideoModelCapabilities(modelSlug).durations;
  const duration = Number(value ?? fallback);
  if (!Number.isFinite(duration)) return fallback;
  return Math.min(max, Math.max(min, Math.round(duration)));
}

export function normalizeVideoParam(modelSlug: string, value: unknown) {
  const caps = getVideoModelCapabilities(modelSlug);
  const text = String(value ?? caps.defaultParam);
  return caps.paramOptions.some((item) => item.value === text) ? text : caps.defaultParam;
}

export function videoParamOptions(modelSlug: string) {
  return getVideoModelCapabilities(modelSlug).paramOptions.map((item) => item.value);
}

export function pickKlingUnitCost(defaultParams: Record<string, unknown> | null | undefined, mode: string, withAudio: boolean) {
  const pricing = defaultParams?.pricing as Record<string, number> | undefined;
  if (!pricing) return null;
  if (mode === "4k") return pricing["4k"] ?? 3;
  const key = `${mode}_${withAudio ? "audio" : "silent"}`;
  return pricing[key] ?? null;
}

export function pickViduUnitCost(defaultParams: Record<string, unknown> | null | undefined, resolution: string) {
  const pricing = defaultParams?.pricing as Record<string, number> | undefined;
  if (!pricing) return null;
  return pricing[resolution] ?? null;
}
