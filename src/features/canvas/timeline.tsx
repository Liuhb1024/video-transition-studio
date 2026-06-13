"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, Download, GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTimeline } from "./use-canvas-data";

type Props = {
  projectId: string;
  timelineId?: string;
};

export function CanvasTimeline({ projectId, timelineId }: Props) {
  const [open, setOpen] = useState(true);
  const [dragId, setDragId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const timelineQuery = useTimeline(projectId);
  const clips = [...(timelineQuery.data?.clips ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  const updateClip = useMutation({
    mutationFn: async ({ id, sortOrder }: { id: string; sortOrder: number }) => {
      const res = await fetch(`/api/timelines/clips/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["canvas-timeline", projectId] })
  });

  const deleteClip = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/timelines/clips/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["canvas-timeline", projectId] })
  });

  const exportMp4 = useMutation({
    mutationFn: async () => {
      if (!timelineId) throw new Error("缺少时间线");
      const res = await fetch("/api/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, timelineId })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{ job: { id: string } }>;
    },
    onSuccess: ({ job }) => {
      const source = new EventSource(`/api/exports/${job.id}/stream`);
      source.onmessage = (event) => {
        const data = JSON.parse(event.data) as { status: string; outputUrl?: string | null };
        if (data.status === "COMPLETED") {
          source.close();
          if (data.outputUrl) window.open(data.outputUrl);
        } else if (data.status === "FAILED" || data.status === "CANCELLED") {
          source.close();
        }
      };
      source.onerror = () => source.close();
    }
  });

  const reorder = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIndex = clips.findIndex((clip) => clip.id === fromId);
    const toIndex = clips.findIndex((clip) => clip.id === toId);
    if (fromIndex < 0 || toIndex < 0) return;
    const next = [...clips];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    next.forEach((clip, index) => {
      if (clip.sortOrder !== index) updateClip.mutate({ id: clip.id, sortOrder: index });
    });
  };

  return (
    <div className="border-t border-border/50 bg-card/70 backdrop-blur-md">
      <div className="flex items-center gap-2 px-4 py-2">
        <button type="button" onClick={() => setOpen((value) => !value)} className="flex flex-1 items-center gap-2 text-sm font-medium">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          时间线
          <span className="text-xs text-muted-foreground">({clips.length} 片段)</span>
        </button>
        <button
          type="button"
          onClick={() => exportMp4.mutate()}
          disabled={!timelineId || clips.length === 0 || exportMp4.isPending}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" /> {exportMp4.isPending ? "导出中…" : "导出 MP4"}
        </button>
      </div>
      {open && (
        <div className="overflow-x-auto px-4 pb-3">
          {clips.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">将结果节点加入时间线后在此排列</p>
          ) : (
            <div className="flex min-w-max gap-2">
              {clips.map((clip, index) => (
                <div
                  key={clip.id}
                  draggable
                  onDragStart={() => setDragId(clip.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (dragId) reorder(dragId, clip.id);
                    setDragId(null);
                  }}
                  onDragEnd={() => setDragId(null)}
                  className={cn(
                    "group relative w-36 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40",
                    dragId === clip.id && "opacity-50"
                  )}
                >
                  <div
                    className="aspect-video bg-cover bg-center"
                    style={{ backgroundImage: clip.thumbnailUrl ? `url(${clip.thumbnailUrl})` : undefined }}
                  />
                  <div className="flex items-center gap-1 px-2 py-1.5">
                    <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="flex-1 truncate text-[11px]">片段 {index + 1}</span>
                    <span className="text-[10px] text-muted-foreground">{(clip.durationMs / 1000).toFixed(1)}s</span>
                    <button
                      type="button"
                      onClick={() => deleteClip.mutate(clip.id)}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label="删除片段"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
