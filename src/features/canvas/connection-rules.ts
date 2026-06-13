import type { AppNode, AppNodeData } from "./types";

type NodeKind = AppNodeData["kind"];

export type ConnectionRule = {
  from: NodeKind;
  to: NodeKind;
  targetHandle: string;
  sourceHandle?: string;
  label: string;
  match?: (source: AppNode) => boolean;
};

export const CANVAS_CONNECTION_RULES: ConnectionRule[] = [
  { from: "reference-video", to: "video-analyze", targetHandle: "video", label: "参考视频 → 视频分析" },
  { from: "video-analyze", to: "llm-prompt", targetHandle: "analysis", sourceHandle: "corpus", label: "视频分析 → LLM" },
  { from: "template", to: "llm-prompt", targetHandle: "template", sourceHandle: "template-out", label: "模板 → LLM" },
  { from: "llm-prompt", to: "vlm-prompt", targetHandle: "llm", sourceHandle: "prompt", label: "LLM → VLM" },
  {
    from: "asset",
    to: "vlm-prompt",
    targetHandle: "first-frame",
    label: "首帧素材 → VLM",
    match: (source) => source.data.kind === "asset" && source.data.role === "first_frame"
  },
  {
    from: "asset",
    to: "vlm-prompt",
    targetHandle: "last-frame",
    label: "尾帧素材 → VLM",
    match: (source) => source.data.kind === "asset" && source.data.role === "last_frame"
  },
  { from: "effect-prompt", to: "vlm-prompt", targetHandle: "effect", sourceHandle: "effect-out", label: "完整 Prompt → VLM「完整 Prompt」" },
  {
    from: "transition-prompt",
    to: "llm-prompt",
    targetHandle: "template",
    sourceHandle: "prompt-out",
    label: "骨架 → LLM「骨架·模板」",
    match: (source) => source.data.kind === "transition-prompt" && source.data.variant === "skeleton"
  },
  {
    from: "transition-prompt",
    to: "vlm-prompt",
    targetHandle: "effect",
    sourceHandle: "prompt-out",
    label: "完整 Prompt → VLM「完整 Prompt」",
    match: (source) => source.data.kind === "transition-prompt" && source.data.variant === "full"
  },
  { from: "vlm-prompt", to: "generation", targetHandle: "prompt", sourceHandle: "prompt", label: "VLM → 生成" },
  {
    from: "asset",
    to: "i2v-prompt",
    targetHandle: "single-frame",
    label: "单帧素材 → I2V",
    match: (source) => source.data.kind === "asset"
  },
  {
    from: "transition-prompt",
    to: "i2v-prompt",
    targetHandle: "template",
    sourceHandle: "prompt-out",
    label: "I2V Prompt → I2V 节点",
    match: (source) => source.data.kind === "transition-prompt" && source.data.variant === "full"
  },
  { from: "effect-prompt", to: "i2v-prompt", targetHandle: "template", sourceHandle: "effect-out", label: "效果 Prompt → I2V" },
  { from: "i2v-prompt", to: "generation", targetHandle: "prompt", sourceHandle: "prompt", label: "I2V → 生成" },
  {
    from: "asset",
    to: "generation",
    targetHandle: "first-frame",
    label: "首帧素材 → 生成",
    match: (source) => source.data.kind === "asset" && source.data.role === "first_frame"
  },
  {
    from: "asset",
    to: "generation",
    targetHandle: "last-frame",
    label: "尾帧素材 → 生成",
    match: (source) => source.data.kind === "asset" && source.data.role === "last_frame"
  }
];

export const CANVAS_FLOW_STEPS = [
  "① 首尾帧素材 → VLM + 生成",
  "② 完整 Prompt → VLM「完整 Prompt」口（常用）",
  "③ 骨架 → LLM「骨架·模板」口（抄参考视频时）",
  "④ VLM 生成 Prompt → 生成节点 → 点击生成",
  "⑤ 单帧 + I2V Prompt → I2V 节点 → 生成（videoMode=first/last）"
];

function kindOf(node: AppNode | undefined) {
  return node?.data.kind;
}

export function isValidCanvasConnection(params: {
  source: AppNode;
  target: AppNode;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}) {
  const { source, target, sourceHandle, targetHandle } = params;
  if (!targetHandle) return false;
  const sourceKind = kindOf(source);
  const targetKind = kindOf(target);
  if (!sourceKind || !targetKind) return false;

  return CANVAS_CONNECTION_RULES.some((rule) => {
    if (rule.from !== sourceKind || rule.to !== targetKind || rule.targetHandle !== targetHandle) return false;
    if (rule.sourceHandle && rule.sourceHandle !== (sourceHandle ?? null)) return false;
    if (rule.match && !rule.match(source)) return false;
    return true;
  });
}

export function applyConnectionBinding(
  source: AppNode,
  target: AppNode,
  targetHandle: string
): Partial<AppNodeData> | null {
  if (target.data.kind === "video-analyze" && targetHandle === "video" && source.data.kind === "reference-video") {
    return { linkedVideoNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "llm-prompt" && targetHandle === "analysis" && source.data.kind === "video-analyze") {
    return { linkedAnalysisNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "llm-prompt" && targetHandle === "template" && source.data.kind === "template") {
    return {
      templateId: source.data.templateId,
      templatePrompt: source.data.promptTemplate
    } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "llm" && source.data.kind === "llm-prompt") {
    return { linkedLlmNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "first-frame" && source.data.kind === "asset") {
    return { linkedFirstAssetId: source.data.assetId } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "last-frame" && source.data.kind === "asset") {
    return { linkedLastAssetId: source.data.assetId } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "effect" && source.data.kind === "effect-prompt") {
    return { linkedEffectNodeId: source.id } as Partial<AppNodeData>;
  }
  if (
    target.data.kind === "llm-prompt" &&
    targetHandle === "template" &&
    source.data.kind === "transition-prompt" &&
    source.data.variant === "skeleton"
  ) {
    return {
      templateId: source.data.refId,
      templatePrompt: source.data.promptText
    } as Partial<AppNodeData>;
  }
  if (
    target.data.kind === "vlm-prompt" &&
    targetHandle === "effect" &&
    source.data.kind === "transition-prompt" &&
    source.data.variant === "full"
  ) {
    return { linkedEffectNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "prompt" && source.data.kind === "vlm-prompt") {
    return { llmNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "i2v-prompt" && targetHandle === "single-frame" && source.data.kind === "asset") {
    return {
      linkedAssetId: source.data.assetId,
      linkedFrameRole: source.data.role
    } as Partial<AppNodeData>;
  }
  if (target.data.kind === "i2v-prompt" && targetHandle === "template") {
    if (source.data.kind === "transition-prompt" && source.data.variant === "full") {
      return {
        linkedTemplateNodeId: source.id,
        promptText: source.data.promptText
      } as Partial<AppNodeData>;
    }
    if (source.data.kind === "effect-prompt") {
      return {
        linkedTemplateNodeId: source.id,
        promptText: source.data.promptZh
      } as Partial<AppNodeData>;
    }
  }
  if (target.data.kind === "generation" && targetHandle === "prompt" && source.data.kind === "i2v-prompt") {
    return { llmNodeId: source.id } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "first-frame" && source.data.kind === "asset") {
    return { firstFrameId: source.data.role === "first_frame" ? source.data.assetId : undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "last-frame" && source.data.kind === "asset") {
    return { lastFrameId: source.data.role === "last_frame" ? source.data.assetId : undefined } as Partial<AppNodeData>;
  }
  return null;
}

export function revokeConnectionBinding(
  source: AppNode,
  target: AppNode,
  targetHandle: string
): Partial<AppNodeData> | null {
  if (target.data.kind === "video-analyze" && targetHandle === "video" && source.data.kind === "reference-video") {
    if (target.data.linkedVideoNodeId !== source.id) return null;
    return { linkedVideoNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "llm-prompt" && targetHandle === "analysis" && source.data.kind === "video-analyze") {
    if (target.data.linkedAnalysisNodeId !== source.id) return null;
    return { linkedAnalysisNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "llm-prompt" && targetHandle === "template") {
    if (source.data.kind === "template" && target.data.templateId === source.data.templateId) {
      return { templateId: undefined, templatePrompt: undefined } as Partial<AppNodeData>;
    }
    if (
      source.data.kind === "transition-prompt" &&
      source.data.variant === "skeleton" &&
      target.data.templateId === source.data.refId
    ) {
      return { templateId: undefined, templatePrompt: undefined } as Partial<AppNodeData>;
    }
    return null;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "llm" && source.data.kind === "llm-prompt") {
    if (target.data.linkedLlmNodeId !== source.id) return null;
    return { linkedLlmNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "first-frame" && source.data.kind === "asset") {
    if (target.data.linkedFirstAssetId !== source.data.assetId) return null;
    return { linkedFirstAssetId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "last-frame" && source.data.kind === "asset") {
    if (target.data.linkedLastAssetId !== source.data.assetId) return null;
    return { linkedLastAssetId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "vlm-prompt" && targetHandle === "effect") {
    if (target.data.linkedEffectNodeId !== source.id) return null;
    return { linkedEffectNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "prompt" && source.data.kind === "vlm-prompt") {
    if (target.data.llmNodeId !== source.id) return null;
    return { llmNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "i2v-prompt" && targetHandle === "single-frame" && source.data.kind === "asset") {
    if (target.data.linkedAssetId !== source.data.assetId) return null;
    return { linkedAssetId: undefined, linkedFrameRole: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "i2v-prompt" && targetHandle === "template") {
    if (target.data.linkedTemplateNodeId !== source.id) return null;
    return { linkedTemplateNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "prompt" && source.data.kind === "i2v-prompt") {
    if (target.data.llmNodeId !== source.id) return null;
    return { llmNodeId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "first-frame" && source.data.kind === "asset") {
    if (target.data.firstFrameId !== source.data.assetId) return null;
    return { firstFrameId: undefined } as Partial<AppNodeData>;
  }
  if (target.data.kind === "generation" && targetHandle === "last-frame" && source.data.kind === "asset") {
    if (target.data.lastFrameId !== source.data.assetId) return null;
    return { lastFrameId: undefined } as Partial<AppNodeData>;
  }
  return null;
}

export function resolveDurationFromPromptChain(
  edges: { source: string; target: string; sourceHandle?: string | null }[],
  nodes: AppNode[],
  promptNodeId: string,
  defaultDuration = 5
) {
  const vlmEdge = edges.find((edge) => edge.source === promptNodeId && edge.sourceHandle === "prompt");
  if (!vlmEdge) return defaultDuration;
  const genEdge = edges.find((edge) => edge.source === vlmEdge.target && edge.sourceHandle === "prompt");
  if (!genEdge) return defaultDuration;
  const gen = nodes.find((node) => node.id === genEdge.target);
  return gen?.data.kind === "generation" ? gen.data.duration : defaultDuration;
}
