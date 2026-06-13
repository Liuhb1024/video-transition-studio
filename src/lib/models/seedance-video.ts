export const SEEDANCE_DURATIONS = { min: 4, max: 15, default: 5 } as const;

export const SEEDANCE_RATIOS = ["adaptive", "16:9", "4:3", "1:1", "3:4", "9:16", "21:9"] as const;

export type SeedanceRatio = (typeof SEEDANCE_RATIOS)[number];

export const SEEDANCE_RATIO_OPTIONS = [
  { value: "adaptive", label: "自适应", w: 9, h: 16 },
  { value: "9:16", label: "9:16", w: 9, h: 16 },
  { value: "16:9", label: "16:9", w: 16, h: 9 },
  { value: "1:1", label: "1:1", w: 1, h: 1 },
  { value: "21:9", label: "21:9", w: 21, h: 9 }
] as const;

export function clampSeedanceDuration(value: unknown) {
  const duration = Number(value ?? SEEDANCE_DURATIONS.default);
  if (!Number.isFinite(duration)) return SEEDANCE_DURATIONS.default;
  return Math.min(SEEDANCE_DURATIONS.max, Math.max(SEEDANCE_DURATIONS.min, Math.round(duration)));
}

export function normalizeSeedanceRatio(value: unknown): SeedanceRatio {
  const text = String(value ?? "adaptive");
  if (text === "9:21") return "9:16";
  if ((SEEDANCE_RATIOS as readonly string[]).includes(text)) return text as SeedanceRatio;
  return "adaptive";
}

export function seedanceMaxResolution(modelId: string) {
  return modelId.includes("fast") ? "720p" : "1080p";
}

export function normalizeSeedanceResolution(modelId: string, value: unknown) {
  const allowed = modelId.includes("fast") ? ["480p", "720p"] : ["480p", "720p", "1080p"];
  return allowed.includes(String(value)) ? String(value) : "720p";
}

export function resolveGenerateAudio(params: Record<string, unknown>) {
  const value = params.generate_audio ?? params.generateAudio;
  return value === true || value === 1 || value === "true";
}
