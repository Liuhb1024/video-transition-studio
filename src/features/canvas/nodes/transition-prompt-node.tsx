"use client";

import { memo, useCallback } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ArrowRight, BookOpen, Expand, Trash2 } from "lucide-react";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import { assetCategoryLabel } from "@/lib/transition-prompt/guide";
import { PROMPT_CONNECT_GUIDE, I2V_CONNECT_GUIDE } from "@/lib/transition-prompt/connect-guide";
import { usePromptTextPreview } from "@/components/prompt-text-preview";
import type { TransitionPromptNodeData } from "../types";

function TransitionPromptNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as TransitionPromptNodeData;
  const removeNode = useCanvasStore((state) => state.removeNode);
  const { openPromptPreview } = usePromptTextPreview();
  const isSkeleton = node.variant === "skeleton";
  const isI2v = node.category === "i2v" && !isSkeleton;
  const guide = isSkeleton ? PROMPT_CONNECT_GUIDE.skeleton : isI2v ? I2V_CONNECT_GUIDE.template : PROMPT_CONNECT_GUIDE.full;

  const openFullPreview = useCallback(() => {
    openPromptPreview({
      title: node.title,
      text: node.promptText,
      badge: `${assetCategoryLabel(node.category)} · ${guide.badge}`
    });
  }, [guide.badge, node.category, node.promptText, node.title, openPromptPreview]);

  return (
    <BaseNode
      selected={selected}
      nodeType="transition-prompt"
      accent={isSkeleton ? "#a78bfa" : isI2v ? "#f97316" : "#7c3aed"}
      className="relative w-80"
    >
      <NodeHeader
        icon={<BookOpen className="h-4 w-4 text-violet-400" />}
        title={node.title}
        subtitle={`${guide.badge} · ${assetCategoryLabel(node.category)}`}
      />
      <div className="space-y-2 p-3">
        <div
          className={`rounded-md border px-2.5 py-2 text-[11px] leading-5 ${
            isSkeleton
              ? "border-violet-400/60 bg-violet-950/50 text-foreground"
              : isI2v
                ? "border-orange-400/60 bg-orange-950/40 text-foreground"
                : "border-cyan-400/60 bg-cyan-950/40 text-foreground"
          }`}
        >
          <p className="flex items-center gap-1 font-semibold text-foreground">
            <ArrowRight className="h-3 w-3 shrink-0" />
            从右侧圆点拖线到：{guide.target}
          </p>
          <p className="mt-1 text-foreground/80">{guide.when}</p>
        </div>
        <button
          type="button"
          onDoubleClick={openFullPreview}
          onClick={openFullPreview}
          className="nodrag nowheel group w-full rounded-md border border-border/50 bg-muted/30 p-2 text-left transition-colors hover:border-violet-400/50 hover:bg-muted/50"
          title="单击或双击预览全文"
        >
          <pre className="max-h-28 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-5 text-foreground/90 group-hover:text-foreground">
            {node.promptText}
          </pre>
        </button>
        <button
          type="button"
          onClick={openFullPreview}
          className="nodrag nowheel flex w-full items-center justify-center gap-1 rounded-md border border-violet-500/30 py-1 text-[10px] text-violet-300 hover:bg-violet-500/10"
        >
          <Expand className="h-3 w-3" /> 预览全文
        </button>
        {!isSkeleton && node.difficulty && (
          <span className="inline-block rounded bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground">{node.difficulty}</span>
        )}
        <button type="button" onClick={() => removeNode(id)} className="nodrag nowheel flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span
        className={`pointer-events-none absolute -right-[72px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold ${
          isSkeleton ? "bg-violet-600/90 text-white" : isI2v ? "bg-orange-600/90 text-white" : "bg-cyan-600/90 text-white"
        }`}
      >
        {guide.short}
      </span>
      <Handle id="prompt-out" type="source" position={Position.Right} className="!h-3.5 !w-3.5 !border-2 !border-background !bg-violet-400" />
    </BaseNode>
  );
}

export const TransitionPromptNode = memo(TransitionPromptNodeComponent);
