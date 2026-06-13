import type { Node, Edge } from "@xyflow/react";
import type { VideoAnalysisCorpus } from "@/lib/canvas/video-analysis";

export type FrameRole = "first_frame" | "last_frame";

export type VideoFrameMode = "first" | "last" | "both";

export type NodeRunStatus = "idle" | "running" | "done" | "failed";

export type GenerationStatus =
  | "idle"
  | "PENDING"
  | "QUEUED"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export function normalizeGenerationStatus(status: string): GenerationStatus {
  if (status === "idle") return "idle";
  if (status === "RUNNING") return "PROCESSING";
  if (
    status === "PENDING" ||
    status === "QUEUED" ||
    status === "PROCESSING" ||
    status === "COMPLETED" ||
    status === "FAILED" ||
    status === "CANCELLED"
  ) {
    return status;
  }
  return "FAILED";
}

export function isActiveGenerationStatus(status: GenerationStatus) {
  return status === "PENDING" || status === "QUEUED" || status === "PROCESSING";
}

export type AssetNodeData = {
  kind: "asset";
  assetId: string;
  name: string;
  thumbnailUrl?: string | null;
  url?: string | null;
  role: FrameRole;
};

export type TemplateNodeData = {
  kind: "template";
  templateId: string;
  name: string;
  category: string;
  promptTemplate: string;
};

export type ReferenceVideoNodeData = {
  kind: "reference-video";
  assetId?: string;
  videoUrl?: string | null;
  fileName?: string | null;
  source?: "upload" | "url";
};

export type VideoAnalyzeNodeData = {
  kind: "video-analyze";
  status: NodeRunStatus;
  progress: number;
  error?: string;
  corpus?: VideoAnalysisCorpus;
  linkedVideoNodeId?: string;
};

export type LlmPromptNodeData = {
  kind: "llm-prompt";
  status: NodeRunStatus;
  error?: string;
  userNote?: string;
  promptText?: string;
  modelSlug: string;
  linkedAnalysisNodeId?: string;
  templateId?: string;
  templatePrompt?: string;
};

export type EffectPromptNodeData = {
  kind: "effect-prompt";
  promptId: string;
  title: string;
  promptZh: string;
  category: string;
};

export type TransitionPromptNodeData = {
  kind: "transition-prompt";
  variant: "full" | "skeleton";
  refId: string;
  title: string;
  category: string;
  promptText: string;
  difficulty?: string;
};

export type I2vPromptNodeData = {
  kind: "i2v-prompt";
  status: NodeRunStatus;
  error?: string;
  userNote?: string;
  promptText?: string;
  linkedAssetId?: string;
  linkedFrameRole?: FrameRole;
  linkedTemplateNodeId?: string;
};

export type VlmPromptNodeData = {
  kind: "vlm-prompt";
  status: NodeRunStatus;
  error?: string;
  userNote?: string;
  promptText?: string;
  linkedFirstAssetId?: string;
  linkedLastAssetId?: string;
  linkedLlmNodeId?: string;
  linkedEffectNodeId?: string;
};

export type GenerationNodeData = {
  kind: "generation";
  status: GenerationStatus;
  progress: number;
  taskId?: string;
  llmNodeId?: string;
  error?: string;
  modelSlug: string;
  resolution: string;
  duration: number;
  aspectRatio: string;
  generateAudio: boolean;
  videoMode: VideoFrameMode;
  firstFrameId?: string;
  lastFrameId?: string;
};

export type ResultNodeData = {
  kind: "result";
  resultId: string;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  score?: number | null;
  modelName?: string | null;
};

export type PromptSourceNodeData = LlmPromptNodeData | VlmPromptNodeData | I2vPromptNodeData;

export type AppNodeData =
  | AssetNodeData
  | TemplateNodeData
  | ReferenceVideoNodeData
  | VideoAnalyzeNodeData
  | LlmPromptNodeData
  | EffectPromptNodeData
  | TransitionPromptNodeData
  | VlmPromptNodeData
  | I2vPromptNodeData
  | GenerationNodeData
  | ResultNodeData;

export type AppNode = Node<AppNodeData>;
export type AppEdge = Edge;

export type DragPayload =
  | { type: "asset"; assetId: string; name: string; thumbnailUrl?: string | null; url?: string | null }
  | { type: "template"; templateId: string; name: string; category: string; promptTemplate: string }
  | { type: "reference-video" }
  | { type: "video-analyze" }
  | { type: "llm-prompt" }
  | { type: "vlm-prompt" }
  | { type: "i2v-prompt" }
  | { type: "effect-prompt"; promptId: string; title: string; promptZh: string; category: string }
  | {
      type: "transition-prompt";
      variant: "full" | "skeleton";
      refId: string;
      title: string;
      category: string;
      promptText: string;
      difficulty?: string;
    }
  | { type: "generation" }
  | { type: "result"; resultId: string; videoUrl?: string | null; thumbnailUrl?: string | null; score?: number | null; modelName?: string | null };

export const DRAG_MIME = "application/transitionbench-node";
