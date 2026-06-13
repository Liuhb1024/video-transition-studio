"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Sparkles, Trash2 } from "lucide-react";
import { categoryLabel } from "@/lib/i18n/labels";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { EffectPromptNodeData } from "../types";

function EffectPromptNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as EffectPromptNodeData;
  const removeNode = useCanvasStore((state) => state.removeNode);

  return (
    <BaseNode selected={selected} nodeType="effect-prompt" accent="#fbbf24" className="relative w-64">
      <NodeHeader icon={<Sparkles className="h-4 w-4 text-amber-400" />} title={node.title} subtitle={categoryLabel(node.category)} />
      <div className="space-y-2 p-3">
        <p className="rounded-md border border-cyan-500/50 bg-cyan-950/40 px-2 py-1 text-[11px] font-medium text-foreground">→ VLM「完整 Prompt」口</p>
        <p className="line-clamp-4 text-[11px] leading-5 text-foreground/85">{node.promptZh}</p>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span className="pointer-events-none absolute -right-[52px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-cyan-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">→ VLM</span>
      <Handle id="effect-out" type="source" position={Position.Right} className="!h-3 !w-3 !border-2 !border-background !bg-amber-400" />
    </BaseNode>
  );
}

export const EffectPromptNode = memo(EffectPromptNodeComponent);
