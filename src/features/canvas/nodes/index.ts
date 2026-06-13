import type { NodeTypes } from "@xyflow/react";
import { AssetNode } from "./asset-node";
import { TemplateNode } from "./template-node";
import { ReferenceVideoNode } from "./reference-video-node";
import { VideoAnalyzeNode } from "./video-analyze-node";
import { LlmPromptNode } from "./llm-prompt-node";
import { EffectPromptNode } from "./effect-prompt-node";
import { TransitionPromptNode } from "./transition-prompt-node";
import { VlmPromptNode } from "./vlm-prompt-node";
import { I2vPromptNode } from "./i2v-prompt-node";
import { GenerationNode } from "./generation-node";
import { ResultNode } from "./result-node";

export const nodeTypes: NodeTypes = {
  asset: AssetNode,
  template: TemplateNode,
  "reference-video": ReferenceVideoNode,
  "video-analyze": VideoAnalyzeNode,
  "llm-prompt": LlmPromptNode,
  "effect-prompt": EffectPromptNode,
  "transition-prompt": TransitionPromptNode,
  "vlm-prompt": VlmPromptNode,
  "i2v-prompt": I2vPromptNode,
  generation: GenerationNode,
  result: ResultNode
};
