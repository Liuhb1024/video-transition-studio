"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { LlmPromptNodeData } from "../types";

function LlmPromptNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as LlmPromptNodeData;
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const runLlmPrompt = useCanvasStore((state) => state.runLlmPrompt);
  const running = node.status === "running";

  return (
    <BaseNode selected={selected} nodeType="llm-prompt" accent="#8b5cf6" className="relative w-80">
      <span className="pointer-events-none absolute -left-[52px] top-[30%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">分析语料</span>
      <Handle id="analysis" type="target" position={Position.Left} className="!top-[30%] !h-3 !w-3 !border-2 !border-background !bg-violet-400" />
      <span className="pointer-events-none absolute -left-[68px] top-[58%] -translate-y-1/2 whitespace-nowrap rounded bg-violet-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">骨架·模板</span>
      <Handle id="template" type="target" position={Position.Left} className="!top-[58%] !h-3.5 !w-3.5 !border-2 !border-background !bg-violet-300" />
      <NodeHeader icon={<Sparkles className="h-4 w-4 text-violet-400" />} title="LLM Prompt" subtitle={running ? "生成中…" : node.promptText ? "草稿就绪" : "待生成"} />
      <div className="space-y-2 p-3">
        <p className="rounded-md border border-violet-500/50 bg-violet-950/40 px-2 py-1.5 text-[11px] leading-5 text-foreground">
          左侧「骨架·模板」← 只接 Prompt 库里的<span className="font-bold">骨架</span>。需先接「分析语料」。
        </p>
        <Textarea
          value={node.userNote ?? ""}
          onChange={(event) => updateNodeData(id, { userNote: event.target.value })}
          placeholder="补充要求（可选）：如时长、风格、平台…"
          className="nodrag min-h-[56px] text-xs"
          disabled={running}
        />
        {node.templatePrompt && (
          <p className="rounded bg-violet-600/30 px-2 py-1 text-[11px] font-medium text-foreground">✓ 已接入骨架模板</p>
        )}
        <Textarea
          value={node.promptText ?? ""}
          onChange={(event) => updateNodeData(id, { promptText: event.target.value, status: "done" })}
          placeholder="生成后的 Prompt 会出现在这里，可直接编辑"
          className="nodrag min-h-[140px] text-xs leading-5"
          disabled={running}
        />
        {node.error && <p className="rounded bg-destructive/10 p-2 text-[11px] text-destructive">{node.error}</p>}
        <Button size="sm" className="w-full" disabled={running} onClick={() => void runLlmPrompt(id)}>
          {running ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              生成中…
            </>
          ) : node.promptText ? (
            "重新生成"
          ) : (
            "生成 Prompt"
          )}
        </Button>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span className="pointer-events-none absolute -right-[32px] top-[50%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">→ VLM</span>
      <Handle id="prompt" type="source" position={Position.Right} className="!top-[50%] !h-3 !w-3 !border-2 !border-background !bg-violet-400" />
    </BaseNode>
  );
}

export const LlmPromptNode = memo(LlmPromptNodeComponent);
