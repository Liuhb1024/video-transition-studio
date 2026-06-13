"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Clapperboard, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import { I2V_FLOW_GUIDE } from "@/lib/transition-prompt/i2v-flow-guide";
import type { I2vPromptNodeData } from "../types";

function I2vPromptNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as I2vPromptNodeData;
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const runI2vPrompt = useCanvasStore((state) => state.runI2vPrompt);
  const running = node.status === "running";
  const ready = Boolean(node.linkedAssetId && node.promptText?.trim());

  return (
    <BaseNode selected={selected} nodeType="i2v-prompt" accent="#f97316" className="relative w-[22rem]">
      <span className="pointer-events-none absolute -left-[40px] top-[28%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">①单帧</span>
      <Handle id="single-frame" type="target" position={Position.Left} className="!top-[28%] !h-3 !w-3 !border-2 !border-background !bg-emerald-400" />
      <span className="pointer-events-none absolute -left-[72px] top-[62%] -translate-y-1/2 whitespace-nowrap rounded bg-orange-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">②模板</span>
      <Handle id="template" type="target" position={Position.Left} className="!top-[62%] !h-3.5 !w-3.5 !border-2 !border-background !bg-orange-400" />
      <NodeHeader
        icon={<Clapperboard className="h-4 w-4 text-orange-400" />}
        title="I2V 图生视频"
        subtitle={running ? "分析中…" : ready ? "可连生成" : "按下方 5 步操作"}
      />
      <div className="space-y-2 p-3">
        <div className="rounded-md border border-orange-500/50 bg-orange-950/40 px-2 py-2">
          <p className="text-[10px] font-bold leading-4 text-orange-100">{I2V_FLOW_GUIDE.oneLiner}</p>
          <ol className="mt-1.5 space-y-1">
            {I2V_FLOW_GUIDE.steps.map((step) => (
              <li key={step.n} className="flex gap-1.5 text-[10px] leading-4 text-foreground/90">
                <span className="font-bold text-orange-400">{step.n}.</span>
                <span>
                  <span className="font-semibold">{step.title}</span> {step.body}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[9px]">
          <span className={`rounded px-1 py-1 text-center font-medium ${node.linkedAssetId ? "bg-emerald-600/50 text-emerald-50" : "bg-muted/80 text-foreground/60"}`}>
            ①单帧{node.linkedAssetId ? "✓" : ""}
          </span>
          <span className={`rounded px-1 py-1 text-center font-medium ${node.linkedTemplateNodeId ? "bg-orange-600/50 text-orange-50" : "bg-muted/80 text-foreground/60"}`}>
            ②模板{node.linkedTemplateNodeId ? "✓" : "选"}
          </span>
          <span className={`rounded px-1 py-1 text-center font-medium ${node.promptText?.trim() ? "bg-sky-600/50 text-sky-50" : "bg-muted/80 text-foreground/60"}`}>
            ③Prompt{node.promptText?.trim() ? "✓" : ""}
          </span>
        </div>
        <Textarea
          value={node.userNote ?? ""}
          onChange={(event) => updateNodeData(id, { userNote: event.target.value })}
          placeholder="④ 补充：如「保持脸谱不变」「慢推镜头」"
          className="nodrag min-h-[40px] text-xs"
          disabled={running}
        />
        <Textarea
          value={node.promptText ?? ""}
          onChange={(event) => updateNodeData(id, { promptText: event.target.value, status: "done" })}
          placeholder="⑤ I2V Prompt（分析后自动填入，可手改）→ 连生成节点"
          className="nodrag min-h-[120px] text-xs leading-5"
          disabled={running}
        />
        {node.error && <p className="rounded bg-destructive/10 p-2 text-[11px] text-destructive">{node.error}</p>}
        <Button size="sm" className="w-full" disabled={running || !node.linkedAssetId} onClick={() => void runI2vPrompt(id)}>
          {running ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              分析中…
            </>
          ) : !node.linkedAssetId ? (
            "请先连接 ① 单帧素材"
          ) : node.promptText ? (
            "重新分析单图"
          ) : (
            "分析单图并生成 Prompt"
          )}
        </Button>
        <p className="text-center text-[9px] leading-4 text-muted-foreground">右侧 ③ → 生成节点「Prompt」· 生成选尾帧/首帧模式</p>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span className="pointer-events-none absolute -right-[36px] top-[50%] -translate-y-1/2 whitespace-nowrap text-[10px] font-semibold text-foreground">→生成</span>
      <Handle id="prompt" type="source" position={Position.Right} className="!top-[50%] !h-3 !w-3 !border-2 !border-background !bg-orange-400" />
    </BaseNode>
  );
}

export const I2vPromptNode = memo(I2vPromptNodeComponent);
