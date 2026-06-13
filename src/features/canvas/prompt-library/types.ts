export type PromptAsset = {
  id: string;
  category: string;
  tags: unknown;
  title: string;
  promptZh: string;
  description: string;
  difficulty: string;
  usageCount: number;
};

export type PromptAssetsResponse = {
  prompts: PromptAsset[];
  grouped: Record<string, PromptAsset[]>;
  total: number;
};

export type ApplyPromptPayload = {
  title: string;
  promptZh: string;
  source?: "library" | "analysis";
};

export type VideoAnalysis = {
  transitionType: string;
  cameraMovement: string;
  lightingChange: string;
  paceDescription: string;
  keyElements: string[];
  generatedPrompt: string;
};
