export type ImageEditMode = "enhance" | "style-transfer" | "fusion";

export type ImageModelCapabilities = {
  modes: ImageEditMode[];
  maxAssets: number;
  fusionMinAssets: number;
};

const DEFAULT: ImageModelCapabilities = {
  modes: ["enhance", "style-transfer"],
  maxAssets: 1,
  fusionMinAssets: 2
};

const CAPABILITIES: Record<string, ImageModelCapabilities> = {
  "doubao-seedream-5-lite": {
    modes: ["enhance", "style-transfer", "fusion"],
    maxAssets: 4,
    fusionMinAssets: 2
  },
  "gemini-3-1-flash-image": {
    modes: ["enhance", "style-transfer", "fusion"],
    maxAssets: 4,
    fusionMinAssets: 2
  },
  "gpt-image-2-03": {
    modes: ["enhance", "style-transfer"],
    maxAssets: 1,
    fusionMinAssets: 2
  }
};

export function getImageModelCapabilities(modelSlug: string): ImageModelCapabilities {
  return CAPABILITIES[modelSlug] ?? DEFAULT;
}

export function modePromptPrefix(mode: ImageEditMode) {
  if (mode === "style-transfer") return "风格迁移：";
  if (mode === "fusion") return "多图融合：";
  return "";
}
