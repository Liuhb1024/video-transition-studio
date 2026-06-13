"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Clapperboard, Eye, ImageIcon, BookOpen, Sparkles, Trash2, Upload, Video, Wand2, Brain, ScanSearch, Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { useImagePreview } from "@/components/image-preview-provider";
import { AspectRatioPicker } from "@/components/aspect-ratio-picker";
import { type AspectRatio } from "@/lib/models/aspect-ratio";
import { getImageModelCapabilities, type ImageEditMode } from "@/lib/models/image-capabilities";
import { DRAG_MIME, type DragPayload } from "./types";
import { useProject, useResults } from "./use-canvas-data";
import type { ResultData } from "./use-canvas-data";
import { useCanvasStore } from "./store";
import { TransitionPromptPanel } from "./transition-prompt-panel";
import { I2vPromptPanel } from "./i2v-prompt-panel";
import { ConnectionGuideVisual } from "./connection-guide-visual";

function onDragStart(event: React.DragEvent, payload: DragPayload) {
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
}

function Panel({ title, icon, defaultOpen = true, children }: { title: string; icon: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/50">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-medium hover:bg-muted/40"
      >
        {icon}
        <span className="flex-1 text-left">{title}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open ? "" : "-rotate-90")} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

function MaterialPanel({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [prompt, setPrompt] = useState("");
  const [modelSlug, setModelSlug] = useState("doubao-seedream-5-lite");
  const [mode, setMode] = useState<ImageEditMode>("enhance");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const { openPreview } = useImagePreview();
  const caps = getImageModelCapabilities(modelSlug);

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("file", file);
      form.append("projectId", projectId);
      const res = await fetch("/api/assets/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["canvas-project", projectId] })
  });

  const edit = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/images/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetIds: selected, modelSlug, prompt, projectId, mode, aspectRatio })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      setSelected([]);
      setPrompt("");
      queryClient.invalidateQueries({ queryKey: ["canvas-project", projectId] });
    }
  });

  const removeAsset = useMutation({
    mutationFn: async (assetId: string) => {
      const res = await fetch(`/api/assets/${assetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: (_data, assetId) => {
      setSelected((prev) => prev.filter((id) => id !== assetId));
      useCanvasStore.getState().removeAssetNodes(assetId);
      queryClient.invalidateQueries({ queryKey: ["canvas-project", projectId] });
    }
  });

  const assets = project.data?.assets ?? [];

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border/70 py-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <Upload className="h-4 w-4" /> {upload.isPending ? "上传中…" : "上传图片"}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload.mutate(file);
          event.target.value = "";
        }}
      />

      <div className="grid grid-cols-3 gap-1.5">
        {assets.map((asset) => {
          const isSelected = selected.includes(asset.id);
          return (
            <div key={asset.id} className="group relative">
              <button
                type="button"
                draggable
                onDragStart={(event) =>
                  onDragStart(event, {
                    type: "asset",
                    assetId: asset.id,
                    name: asset.originalName,
                    thumbnailUrl: asset.thumbnailUrl,
                    url: asset.imageUrl ?? asset.thumbnailUrl
                  })
                }
                onDoubleClick={(event) => {
                  event.preventDefault();
                  const src = asset.imageUrl ?? asset.thumbnailUrl;
                  if (src) openPreview({ src, title: asset.originalName });
                }}
                onClick={() => setSelected((prev) => (isSelected ? prev.filter((id) => id !== asset.id) : [...prev, asset.id]))}
                className={cn(
                  "aspect-square w-full overflow-hidden rounded-md border bg-muted bg-cover bg-center",
                  isSelected ? "border-primary ring-2 ring-primary/50" : "border-border/60"
                )}
                style={{ backgroundImage: asset.thumbnailUrl ? `url(${asset.thumbnailUrl})` : undefined }}
                title={`${asset.originalName}（双击预览）`}
              />
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  removeAsset.mutate(asset.id);
                }}
                disabled={removeAsset.isPending}
                className="absolute right-0.5 top-0.5 rounded bg-black/60 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="删除素材"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}
        {assets.length === 0 && <p className="col-span-3 py-2 text-center text-[11px] text-muted-foreground">暂无素材，先上传图片</p>}
      </div>

      <div className="space-y-1.5 rounded-md bg-muted/40 p-2">
        <p className="flex items-center gap-1 text-[11px] font-medium"><Wand2 className="h-3 w-3" /> AI 图像编辑</p>
        <select
          value={modelSlug}
          onChange={(event) => {
            const next = event.target.value;
            setModelSlug(next);
            const nextCaps = getImageModelCapabilities(next);
            if (!nextCaps.modes.includes(mode)) setMode("enhance");
          }}
          className="h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        >
          <option value="doubao-seedream-5-lite">豆包 Seedream 5.0 Lite</option>
          <option value="gemini-3-1-flash-image">Gemini 图像编辑</option>
          <option value="gpt-image-2-03">GPT 图像编辑</option>
        </select>
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value as ImageEditMode)}
          className="h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        >
          {caps.modes.includes("enhance") && <option value="enhance">图片编辑</option>}
          {caps.modes.includes("style-transfer") && <option value="style-transfer">风格迁移</option>}
          {caps.modes.includes("fusion") && <option value="fusion">多图融合</option>}
        </select>
        <div className="space-y-1">
          <p className="text-[10px] text-muted-foreground">输出比例</p>
          <AspectRatioPicker value={aspectRatio} onChange={setAspectRatio} disabled={edit.isPending} />
        </div>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="描述想要的画面…"
          rows={2}
          className="w-full resize-none rounded-md border border-border/60 bg-background p-2 text-xs"
        />
        <button
          type="button"
          onClick={() => edit.mutate()}
          disabled={
            selected.length === 0 ||
            !prompt.trim() ||
            edit.isPending ||
            (mode === "fusion" ? selected.length < 2 : selected.length < 1)
          }
          className="w-full rounded-md bg-primary py-1.5 text-[11px] font-medium text-primary-foreground disabled:opacity-50"
        >
          {edit.isPending ? "生成中…" : `生成（已选 ${selected.length}）`}
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground">单击选中 · 双击居中预览</p>
    </div>
  );
}

function WorkflowPanel() {
  const items = [
    { type: "reference-video" as const, label: "参考视频", icon: Video, color: "text-orange-400" },
    { type: "video-analyze" as const, label: "视频分析", icon: ScanSearch, color: "text-cyan-400" },
    { type: "llm-prompt" as const, label: "LLM Prompt", icon: Brain, color: "text-violet-400" },
    { type: "vlm-prompt" as const, label: "VLM 转场 Prompt", icon: Eye, color: "text-cyan-400" },
    { type: "i2v-prompt" as const, label: "I2V 图生视频 Prompt", icon: Film, color: "text-orange-400" },
    { type: "generation" as const, label: "生成任务", icon: Sparkles, color: "text-sky-400" }
  ];

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.type}
          draggable
          onDragStart={(event) => onDragStart(event, { type: item.type })}
          className="flex cursor-grab items-center gap-2 rounded-md border border-border/60 bg-card/60 px-2.5 py-2 hover:border-primary/60"
        >
          <item.icon className={cn("h-4 w-4", item.color)} />
          <span className="text-xs font-medium">{item.label}</span>
        </div>
      ))}
      <p className="text-[11px] leading-4 text-foreground/80">Prompt 库在左侧 · 详见「使用说明」</p>
    </div>
  );
}

function ConnectionGuidePanel() {
  return <ConnectionGuideVisual />;
}

function GenerationPanel() {
  return <WorkflowPanel />;
}

function ResultPreview({ result }: { result: ResultData }) {
  if (result.videoUrl) {
    return (
      <video
        src={result.videoUrl}
        poster={result.thumbnailUrl ?? undefined}
        muted
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
        draggable={false}
      />
    );
  }
  if (result.thumbnailUrl) {
    return (
      <div
        className="h-full w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${result.thumbnailUrl})` }}
      />
    );
  }
  return <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">无预览</div>;
}

function ResultPanel({ projectId }: { projectId: string }) {
  const results = useResults(projectId);
  const queryClient = useQueryClient();
  const data = results.data ?? [];

  const removeResult = useMutation({
    mutationFn: async (resultId: string) => {
      const res = await fetch(`/api/results/${resultId}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: (_payload, resultId) => {
      useCanvasStore.getState().removeResultNodes(resultId);
      queryClient.invalidateQueries({ queryKey: ["canvas-results", projectId] });
      queryClient.invalidateQueries({ queryKey: ["canvas-timeline", projectId] });
    }
  });

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {data.map((result) => (
        <div key={result.id} className="group relative">
          <div
            draggable
            onDragStart={(event) =>
              onDragStart(event, {
                type: "result",
                resultId: result.id,
                videoUrl: result.videoUrl,
                thumbnailUrl: result.thumbnailUrl,
                score: result.score,
                modelName: result.task?.modelConfig?.name
              })
            }
            className="aspect-video cursor-grab overflow-hidden rounded-md border border-border/60 bg-muted"
            title={result.task?.modelConfig?.name ?? "结果"}
          >
            <ResultPreview result={result} />
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              removeResult.mutate(result.id);
            }}
            disabled={removeResult.isPending}
            className="absolute right-0.5 top-0.5 rounded bg-black/60 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
            aria-label="删除结果"
          >
            <Trash2 className="h-3 w-3" />
          </button>
          {result.score != null && (
            <span className="pointer-events-none absolute bottom-0.5 left-0.5 rounded bg-black/60 px-1 text-[9px] text-white">
              {result.score.toFixed(1)}
            </span>
          )}
        </div>
      ))}
      {data.length === 0 && <p className="col-span-2 py-2 text-center text-[11px] text-muted-foreground">暂无生成结果</p>}
    </div>
  );
}

export function CanvasSidebar({ projectId }: { projectId: string }) {
  return (
    <aside className="flex h-full w-72 flex-col overflow-y-auto border-r border-border/50 bg-card backdrop-blur-md">
      <Panel title="素材" icon={<ImageIcon className="h-4 w-4 text-emerald-400" />}>
        <MaterialPanel projectId={projectId} />
      </Panel>
      <Panel title="转场 Prompt 库" icon={<BookOpen className="h-4 w-4 text-violet-400" />}>
        <TransitionPromptPanel />
      </Panel>
      <Panel title="I2V Prompt 库" icon={<Film className="h-4 w-4 text-orange-400" />}>
        <I2vPromptPanel />
      </Panel>
      <Panel title="工作流" icon={<Sparkles className="h-4 w-4 text-sky-400" />}>
        <GenerationPanel />
      </Panel>
      <Panel title="使用说明" icon={<ScanSearch className="h-4 w-4 text-orange-400" />} defaultOpen>
        <ConnectionGuidePanel />
      </Panel>
      <Panel title="结果" icon={<Clapperboard className="h-4 w-4 text-amber-400" />} defaultOpen>
        <ResultPanel projectId={projectId} />
      </Panel>
    </aside>
  );
}
