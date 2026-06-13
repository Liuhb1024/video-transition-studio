export const ASPECT_RATIOS = [
  { value: "9:16", label: "9:16", w: 9, h: 16 },
  { value: "16:9", label: "16:9", w: 16, h: 9 },
  { value: "9:21", label: "9:21", w: 9, h: 21 },
  { value: "21:9", label: "21:9", w: 21, h: 9 }
] as const;

export type AspectRatio = (typeof ASPECT_RATIOS)[number]["value"];

export function normalizeAspectRatio(value: unknown): AspectRatio {
  const text = String(value ?? "9:16");
  return ASPECT_RATIOS.some((item) => item.value === text) ? (text as AspectRatio) : "9:16";
}

export function ratioToPixelSize(ratio: AspectRatio) {
  switch (ratio) {
    case "9:16":
      return { width: 1080, height: 1920 };
    case "16:9":
      return { width: 1920, height: 1080 };
    case "9:21":
      return { width: 1080, height: 2520 };
    case "21:9":
      return { width: 2520, height: 1080 };
  }
}

export function ratioToGptSize(ratio: AspectRatio) {
  switch (ratio) {
    case "9:16":
    case "9:21":
      return "1024x1536";
    case "16:9":
    case "21:9":
      return "1536x1024";
  }
}

export function ratioToGeminiAspectRatio(ratio: AspectRatio) {
  switch (ratio) {
    case "16:9":
      return "16:9";
    case "9:21":
      return "9:16";
    case "21:9":
      return "16:9";
    default:
      return "9:16";
  }
}

export function clampVideoDuration(value: unknown) {
  const duration = Number(value ?? 4);
  if (!Number.isFinite(duration)) return 4;
  return Math.min(15, Math.max(4, Math.round(duration)));
}
