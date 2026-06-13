"use client";

import { memo, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ChevronDown, Loader2, ScanSearch, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { corpusSummaryLines } from "@/lib/canvas/video-analysis";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { VideoAnalyzeNodeData } from "../types";

function VideoAnalyzeNodeComponent({ id, data, selected }: NodeProps) {
  const node = data as VideoAnalyzeNodeData;
  const removeNode = useCanvasStore((state) => state.removeNode);
  const runVideoAnalysis = useCanvasStore((state) => state.runVideoAnalysis);
  const [showRaw, setShowRaw] = useState(false);
  const running = node.status === "running";
  const summary = node.corpus ? corpusSummaryLines(node.corpus) : [];

  return (
    <BaseNode selected={selected} nodeType="video-analyze" accent="#06b6d4" className="relative w-80">
      <span className="pointer-events-none absolute -left-[52px] top-[38%] -translate-y-1/2 whitespace-nowrap text-[10px] text-muted-foreground">参考视频</span>
      <Handle id="video" type="target" position={Position.Left} className="!top-[38%] !h-3 !w-3 !border-2 !border-background !bg-cyan-400" />
      <NodeHeader
        icon={<ScanSearch className="h-4 w-4 text-cyan-400" />}
        title="视频分析"
        subtitle={running ? "分析中…" : node.status === "done" ? "已完成" : "待分析"}
      />
      <div className="space-y-2 p-3">
        {running && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            VLM 分析中，约 30–90 秒…
          </div>
        )}
        {node.error && <p className="rounded bg-destructive/10 p-2 text-[11px] text-destructive">{node.error}</p>}
        {node.corpus && !running && (
          <div className="space-y-2 rounded-md border border-border/50 bg-muted/20 p-2">
            {summary.map((line) => (
              <p key={line} className="text-[11px] leading-5 text-foreground/90">
                {line}
              </p>
            ))}
            {node.corpus.highlights.keyElements.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {node.corpus.highlights.keyElements.slice(0, 6).map((item) => (
                  <Badge key={item} variant="secondary" className="h-5 px-1.5 text-[10px]">
                    {item}
                  </Badge>
                ))}
              </div>
            )}
            {node.corpus.timeline.length > 0 && (
              <div className="space-y-1 border-t border-border/40 pt-2">
                {node.corpus.timeline.slice(0, 3).map((item) => (
                  <p key={item.segment} className="text-[10px] text-muted-foreground">
                    <span className="text-foreground/80">{item.segment}</span> {item.description}
                  </p>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setShowRaw((value) => !value)} className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground">
              <ChevronDown className={`h-3 w-3 transition-transform ${showRaw ? "rotate-180" : ""}`} />
              {showRaw ? "隐藏原始数据" : "查看原始数据"}
            </button>
            {showRaw && (
              <pre className="max-h-32 overflow-auto rounded bg-muted p-2 text-[10px]">{JSON.stringify(node.corpus, null, 2)}</pre>
            )}
          </div>
        )}
        <Button size="sm" className="w-full" disabled={running} onClick={() => void runVideoAnalysis(id)}>
          {running ? "分析中…" : node.status === "done" ? "重新分析" : "开始分析"}
        </Button>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <span className="pointer-events-none absolute -right-[40px] top-[62%] -translate-y-1/2 whitespace-nowrap text-[10px] text-muted-foreground">语料</span>
      <Handle id="corpus" type="source" position={Position.Right} className="!top-[62%] !h-3 !w-3 !border-2 !border-background !bg-cyan-400" />
    </BaseNode>
  );
}

export const VideoAnalyzeNode = memo(VideoAnalyzeNodeComponent);
