"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { showToast } from "@/lib/toast";
import type { ApplyPromptPayload, VideoAnalysis } from "./types";

type Props = {
  projectId: string;
  onApply: (payload: ApplyPromptPayload) => void;
};

export function VideoAnalyzePanel({ projectId, onApply }: Props) {
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("file", file);
      form.append("projectId", projectId);
      const res = await fetch("/api/assets/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{ id: string; url?: string | null; originalName: string }>;
    },
    onSuccess: (data) => {
      if (!data.url) throw new Error("上传成功但未返回视频 URL");
      setVideoUrl(data.url);
      setFileName(data.originalName);
      setAnalysis(null);
      analyze.mutate(data.id);
    },
    onError: (error) => showToast.error(error instanceof Error ? error.message : "上传失败")
  });

  const analyze = useMutation({
    mutationFn: async (assetId: string) => {
      const res = await fetch("/api/prompts/analyze-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{ corpus: VideoAnalysis }>;
    },
    onSuccess: (data) => setAnalysis(data.corpus),
    onError: (error) => showToast.error(error instanceof Error ? error.message : "分析失败")
  });

  const busy = upload.isPending || analyze.isPending;
  const keyElements = useMemo(() => analysis?.keyElements ?? [], [analysis]);

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-6 text-center">
        <Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">上传转场参考视频</p>
        <p className="mb-4 mt-1 text-xs text-muted-foreground">MP4 / MOV / WEBM，最大 500MB</p>
        <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border/60 bg-background px-3 py-1.5 text-xs hover:bg-muted/40">
          {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
          选择视频文件
          <Input
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/x-msvideo"
            className="hidden"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) upload.mutate(file);
              event.target.value = "";
            }}
          />
        </label>
        {fileName && <p className="mt-3 truncate text-xs text-muted-foreground">{fileName}</p>}
      </div>

      {videoUrl && (
        <video src={videoUrl} controls muted playsInline className="aspect-video w-full rounded-lg bg-black" />
      )}

      {busy && (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {upload.isPending ? "上传中…" : "VLM 分析转场中，约需 30–90 秒…"}
        </div>
      )}

      {analysis && !busy && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-muted-foreground">转场类型：</span>
              {analysis.transitionType || "—"}
            </div>
            <div>
              <span className="text-muted-foreground">运镜：</span>
              {analysis.cameraMovement || "—"}
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">光影：</span>
              {analysis.lightingChange || "—"}
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">节奏：</span>
              {analysis.paceDescription || "—"}
            </div>
          </div>
          {keyElements.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {keyElements.map((item) => (
                <Badge key={item} variant="secondary" className="text-[10px]">
                  {item}
                </Badge>
              ))}
            </div>
          )}
          <div className="rounded-xl bg-muted/40 p-3">
            <pre className="max-h-[240px] overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed">
              {analysis.generatedPrompt}
            </pre>
          </div>
          <Button
            className="w-full"
            onClick={() =>
              onApply({
                title: "视频分析 Prompt",
                promptZh: analysis.generatedPrompt,
                source: "analysis"
              })
            }
          >
            <Sparkles className="mr-2 h-4 w-4" />
            应用到生成节点
          </Button>
        </div>
      )}
    </div>
  );
}
