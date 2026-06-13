import { memo, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Clapperboard, Download, Maximize2, Plus, Trash2 } from "lucide-react";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { ResultNodeData } from "../types";

function ResultNodeComponent({ id, data, selected }: NodeProps) {
  const result = data as ResultNodeData;
  const removeNode = useCanvasStore((state) => state.removeNode);
  const timelineId = useCanvasStore((state) => state.timelineId);
  const onInvalidate = useCanvasStore((state) => state.onInvalidate);
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);

  const addToTimeline = useMutation({
    mutationFn: async () => {
      const projectId = useCanvasStore.getState().projectId;
      const timelineRes = await fetch(`/api/timelines?projectId=${projectId}`);
      if (!timelineRes.ok) throw new Error(await timelineRes.text());
      const timelineData = (await timelineRes.json()) as { timeline: { id: string; clips: Array<{ sortOrder: number }> } | null };
      const sortOrder = timelineData.timeline?.clips.length ?? 0;
      const res = await fetch("/api/timelines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timelineId, resultId: result.resultId, durationMs: 4000, sortOrder })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canvas-timeline"] });
      onInvalidate?.();
    }
  });

  return (
    <BaseNode selected={selected} nodeType="result" accent="#fbbf24" className={expanded ? "w-[420px]" : "w-56"}>
      <NodeHeader
        icon={<Clapperboard className="h-4 w-4 text-amber-400" />}
        title={`结果 · ${result.score?.toFixed(1) ?? "-"}`}
        subtitle={result.modelName ?? "生成结果"}
      />
      <Handle type="target" position={Position.Top} className="!h-3 !w-3 !border-2 !border-background !bg-amber-400" style={{ backgroundColor: "#fbbf24" }} />
      <div className="space-y-2 p-3">
        {result.videoUrl ? (
          <video src={result.videoUrl} poster={result.thumbnailUrl ?? undefined} controls className="aspect-video w-full rounded-md bg-black" />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-md bg-muted text-[11px] text-muted-foreground">无视频</div>
        )}
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => addToTimeline.mutate()}
            disabled={!timelineId || addToTimeline.isPending}
            className="flex flex-1 items-center justify-center gap-1 rounded-md bg-primary py-1 text-[11px] font-medium text-primary-foreground disabled:opacity-50"
          >
            <Plus className="h-3 w-3" /> 加入时间线
          </button>
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="rounded-md border border-border/60 px-2 text-muted-foreground hover:text-foreground"
            aria-label="展开预览"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => result.videoUrl && window.open(result.videoUrl)}
            className="rounded-md border border-border/60 px-2 text-muted-foreground hover:text-foreground"
            aria-label="下载"
          >
            <Download className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => removeNode(id)}
            className="rounded-md border border-border/60 px-2 text-muted-foreground hover:text-destructive"
            aria-label="删除节点"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </BaseNode>
  );
}

export const ResultNode = memo(ResultNodeComponent);
