"use client";

import { memo, useRef, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Film, Link2, Trash2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { ReferenceVideoNodeData } from "../types";

function ReferenceVideoNodeComponent({ id, data, selected }: NodeProps) {
  const ref = data as ReferenceVideoNodeData;
  const projectId = useCanvasStore((state) => state.projectId);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState(ref.source === "url" ? ref.videoUrl ?? "" : "");
  const [busy, setBusy] = useState(false);

  async function uploadFile(file: File) {
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("projectId", projectId);
      const res = await fetch("/api/assets/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const payload = (await res.json()) as { id: string; url?: string | null; originalName: string };
      if (!payload.url) throw new Error("上传成功但未返回视频 URL");
      updateNodeData(id, {
        assetId: payload.id,
        videoUrl: payload.url,
        fileName: payload.originalName,
        source: "upload"
      });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "上传失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <BaseNode selected={selected} nodeType="reference-video" accent="#f97316" className="w-72">
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-2 !border-background !bg-orange-400" />
      <NodeHeader icon={<Film className="h-4 w-4 text-orange-400" />} title="参考视频" subtitle={ref.fileName ?? "抖音参考片"} />
      <div className="space-y-2 p-3">
        {ref.videoUrl ? (
          <video src={ref.videoUrl} controls muted playsInline className="aspect-video w-full rounded-md bg-black" />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-md border border-dashed border-border/60 bg-muted/30 text-xs text-muted-foreground">
            上传或填入 URL
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadFile(file);
            event.target.value = "";
          }}
        />
        <Button size="sm" variant="outline" className="w-full" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Upload className="mr-1.5 h-3.5 w-3.5" />
          {busy ? "上传中…" : "本地上传"}
        </Button>
        <div className="flex gap-1">
          <Input
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            placeholder="视频 URL"
            className="nodrag h-8 text-xs"
          />
          <Button
            size="sm"
            variant="secondary"
            className="h-8 shrink-0 px-2"
            onClick={() => {
              const url = urlInput.trim();
              if (!url) return;
              updateNodeData(id, { videoUrl: url, fileName: "远程视频", source: "url", assetId: undefined });
            }}
          >
            <Link2 className="h-3.5 w-3.5" />
          </Button>
        </div>
        <button type="button" onClick={() => removeNode(id)} className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <Handle id="video-out" type="source" position={Position.Right} className="!h-3 !w-3 !border-2 !border-background !bg-orange-400" />
    </BaseNode>
  );
}

export const ReferenceVideoNode = memo(ReferenceVideoNodeComponent);
