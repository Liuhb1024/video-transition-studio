"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Eye, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { VlmPromptNodeData } from "../types";

function VlmPromptNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as VlmPromptNodeData;
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const runVlmPrompt = useCanvasStore((state) => state.runVlmPrompt);
  const running = node.status === "running";

  return (
    <BaseNode selected={selected} nodeType="vlm-prompt" accent="#22d3ee" className="relative w-80">
      <span className="pointer-events-none absolute -left-[40px] top-[20%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">首帧</span>
      <Handle id="first-frame" type="target" position={Position.Left} className="!top-[20%] !h-3 !w-3 !border-2 !border-background !bg-emerald-400" />
      <span className="pointer-events-none absolute -left-[40px] top-[40%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">尾帧</span>
      <Handle id="last-frame" type="target" position={Position.Left} className="!top-[40%] !h-3 !w-3 !border-2 !border-background !bg-pink-400" />
      <span className="pointer-events-none absolute -left-[32px] top-[60%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">LLM</span>
      <Handle id="llm" type="target" position={Position.Left} className="!top-[60%] !h-3 !w-3 !border-2 !border-background !bg-violet-400" />
      <span className="pointer-events-none absolute -left-[72px] top-[80%] -translate-y-1/2 whitespace-nowrap rounded bg-cyan-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">完整 Prompt</span>
      <Handle id="effect" type="target" position={Position.Left} className="!top-[80%] !h-3.5 !w-3.5 !border-2 !border-background !bg-cyan-400" />
      <NodeHeader icon={<Eye className="h-4 w-4 text-cyan-400" />} title="VLM 转场 Prompt" subtitle={running ? "分析中…" : node.promptText ? "已生成" : "待生成"} />
      <div className="space-y-2 p-3">
        <p className="rounded-md border border-cyan-500/50 bg-cyan-950/40 px-2 py-1.5 text-[11px] leading-5 text-foreground">
          「完整 Prompt」← 只接 Prompt 库的<span className="font-bold">完整 Prompt</span>。首帧+尾帧必填。
        </p>
        <div className="flex flex-wrap gap-1 text-[10px]">
          <span className={`rounded px-1.5 py-0.5 font-medium ${node.linkedFirstAssetId ? "bg-emerald-600/40 text-emerald-100" : "bg-muted/80 text-foreground/70"}`}>首帧{node.linkedFirstAssetId ? "✓" : "必填"}</span>
          <span className={`rounded px-1.5 py-0.5 font-medium ${node.linkedLastAssetId ? "bg-pink-600/40 text-pink-100" : "bg-muted/80 text-foreground/70"}`}>尾帧{node.linkedLastAssetId ? "✓" : "必填"}</span>
          <span className={`rounded px-1.5 py-0.5 font-medium ${node.linkedLlmNodeId ? "bg-violet-600/40 text-violet-100" : "bg-muted/80 text-foreground/70"}`}>LLM{node.linkedLlmNodeId ? "✓" : "可选"}</span>
          <span className={`rounded px-1.5 py-0.5 font-medium ${node.linkedEffectNodeId ? "bg-cyan-600/40 text-cyan-100" : "bg-muted/80 text-foreground/70"}`}>完整{node.linkedEffectNodeId ? "✓" : "推荐"}</span>
        </div>
        <Textarea
          value={node.userNote ?? ""}
          onChange={(event) => updateNodeData(id, { userNote: event.target.value })}
          placeholder="补充要求（可选）"
          className="nodrag min-h-[48px] text-xs"
          disabled={running}
        />
        <Textarea
          value={node.promptText ?? ""}
          onChange={(event) => updateNodeData(id, { promptText: event.target.value, status: "done" })}
          placeholder="最终转场 Prompt（连到生成节点）"
          className="nodrag min-h-[140px] text-xs leading-5"
          disabled={running}
        />
        {node.error && <p className="rounded bg-destructive/10 p-2 text-[11px] text-destructive">{node.error}</p>}
        <Button size="sm" className="w-full" disabled={running} onClick={() => void runVlmPrompt(id)}>
          {running ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              分析中…
            </>
          ) : node.promptText ? (
            "重新生成"
          ) : (
            "分析首尾帧并生成 Prompt"
          )}
        </Button>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span className="pointer-events-none absolute -right-[40px] top-[50%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">→ 生成</span>
      <Handle id="prompt" type="source" position={Position.Right} className="!top-[50%] !h-3 !w-3 !border-2 !border-background !bg-cyan-400" />
    </BaseNode>
  );
}

export const VlmPromptNode = memo(VlmPromptNodeComponent);
