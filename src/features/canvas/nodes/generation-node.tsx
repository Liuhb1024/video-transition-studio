import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, Loader2, Play, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore, isGenerationReady } from "../store";
import { getVideoModelCapabilities, clampVideoDuration } from "@/lib/models/video-capabilities";
import { SeedanceRatioPicker } from "@/components/seedance-ratio-picker";
import type { SeedanceRatio } from "@/lib/models/seedance-video";
import { isActiveGenerationStatus, normalizeGenerationStatus, type GenerationNodeData, type GenerationStatus, type VideoFrameMode } from "../types";

type ModelConfig = { slug: string; name: string; type: string };

const PORTS = [
  { id: "first-frame", label: "首帧素材", top: "24%", active: "#34d399", idle: "#64748b" },
  { id: "last-frame", label: "尾帧素材", top: "48%", active: "#f472b6", idle: "#64748b" },
  { id: "prompt", label: "Prompt", top: "72%", active: "#a78bfa", idle: "#64748b" }
] as const;

const statusMeta: Record<GenerationStatus, { label: string; color: string; bar: string }> = {
  idle: { label: "待运行", color: "#94a3b8", bar: "#94a3b8" },
  PENDING: { label: "等待中", color: "#fbbf24", bar: "#fbbf24" },
  QUEUED: { label: "排队中", color: "#fbbf24", bar: "#fbbf24" },
  PROCESSING: { label: "生成中", color: "#38bdf8", bar: "#38bdf8" },
  COMPLETED: { label: "已完成", color: "#34d399", bar: "#34d399" },
  FAILED: { label: "失败", color: "#f87171", bar: "#f87171" },
  CANCELLED: { label: "已取消", color: "#94a3b8", bar: "#94a3b8" }
};

function GenerationNodeComponent({ id, data, selected }: NodeProps) {
  const gen = data as GenerationNodeData;
  const edges = useCanvasStore((state) => state.edges);
  const nodes = useCanvasStore((state) => state.nodes);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const runGeneration = useCanvasStore((state) => state.runGeneration);

  const modelsQuery = useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const res = await fetch("/api/models");
      if (!res.ok) throw new Error("加载模型失败");
      return res.json() as Promise<{ models: ModelConfig[] }>;
    }
  });

  const videoModels = (modelsQuery.data?.models ?? []).filter((model) => model.type === "VIDEO" || model.type === "MOCK");
  const caps = getVideoModelCapabilities(gen.modelSlug);
  const mode: VideoFrameMode = gen.videoMode ?? "both";
  const status = normalizeGenerationStatus(gen.status);
  const ready = isGenerationReady(gen, id, nodes, edges);
  const promptEdge = edges.find((edge) => edge.target === id && edge.targetHandle === "prompt");
  const llmNode = promptEdge ? nodes.find((node) => node.id === promptEdge.source) : null;
  const linkedPrompt =
    llmNode?.data.kind === "vlm-prompt" || llmNode?.data.kind === "i2v-prompt" ? llmNode.data.promptText?.trim() : "";
  const running = isActiveGenerationStatus(status);
  const completed = status === "COMPLETED";
  const failed = status === "FAILED";
  const meta = statusMeta[status] ?? statusMeta.idle;
  const showProgress = status !== "idle";

  const connected = (handleId: string) => edges.some((edge) => edge.target === id && edge.targetHandle === handleId);

  return (
    <BaseNode selected={selected} nodeType="generation" accent="#38bdf8" className="relative w-72">
      {PORTS.filter((port) => port.id === "prompt" || mode === "both" || (mode === "first" && port.id === "first-frame") || (mode === "last" && port.id === "last-frame")).map((port) => {
        const isConnected = connected(port.id);
        const color = isConnected ? port.active : port.idle;
        return (
          <div key={port.id}>
            <span
              className={cn(
                "pointer-events-none absolute -left-[68px] whitespace-nowrap text-[10px]",
                isConnected ? "text-foreground" : "text-muted-foreground"
              )}
              style={{ top: port.top, transform: "translateY(-50%)" }}
            >
              {port.label}
            </span>
            <Handle
              id={port.id}
              type="target"
              position={Position.Left}
              className="!h-3 !w-3 !border-2 !border-background"
              style={{ top: port.top, backgroundColor: color }}
            />
          </div>
        );
      })}

      <NodeHeader icon={<Sparkles className="h-4 w-4 text-sky-400" />} title="生成任务" subtitle={meta.label} />
      <p className="border-b border-border/60 px-3 py-1.5 text-[10px] leading-4 text-muted-foreground">
        {mode === "last"
          ? "I2V：尾帧素材 + I2V Prompt → 选「尾帧生视频」"
          : mode === "first"
            ? "I2V：首帧素材 + I2V Prompt → 选「首帧生视频」"
            : "转场：首尾帧 + VLM Prompt → 选「首尾帧生视频」"}
      </p>

      <div className="space-y-2 p-3">
        <select
          value={mode}
          onChange={(event) => {
            const nextMode = event.target.value as VideoFrameMode;
            const patch: Partial<GenerationNodeData> = { videoMode: nextMode };
            if (nextMode === "first") patch.lastFrameId = undefined;
            if (nextMode === "last") patch.firstFrameId = undefined;
            updateNodeData(id, patch);
          }}
          disabled={running || completed}
          className="nodrag h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        >
          <option value="both">首尾帧生视频</option>
          <option value="first">首帧生视频</option>
          <option value="last">尾帧生视频</option>
        </select>
        <div className="flex items-center justify-between gap-2">
          {(mode === "both" || mode === "first") && (
            <div className="flex flex-col items-center gap-0.5">
              <span
                className="inline-block h-3 w-3 rounded-full border border-background"
                style={{ backgroundColor: gen.firstFrameId ? "#34d399" : "#475569" }}
              />
              <span className="text-[9px] text-muted-foreground">首帧</span>
            </div>
          )}
          {(mode === "both" || mode === "last") && (
            <div className="flex flex-col items-center gap-0.5">
              <span
                className="inline-block h-3 w-3 rounded-full border border-background"
                style={{ backgroundColor: gen.lastFrameId ? "#f472b6" : "#475569" }}
              />
              <span className="text-[9px] text-muted-foreground">尾帧</span>
            </div>
          )}
          <div className="flex flex-col items-center gap-0.5">
            <span
              className="inline-block h-3 w-3 rounded-full border border-background"
              style={{ backgroundColor: linkedPrompt ? "#a78bfa" : "#475569" }}
            />
            <span className="text-[9px] text-muted-foreground">Prompt</span>
          </div>
        </div>

        {linkedPrompt && (
          <details className="rounded-md border border-border/50 bg-muted/20 px-2 py-1">
            <summary className="cursor-pointer text-[10px] text-muted-foreground hover:text-foreground">已连接 Prompt</summary>
            <p className="mt-1 max-h-16 overflow-y-auto whitespace-pre-wrap text-[10px] leading-relaxed text-foreground/90">{linkedPrompt}</p>
          </details>
        )}

        {showProgress && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span style={{ color: meta.color }}>{meta.label}</span>
              <span className="text-muted-foreground">{gen.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full transition-all" style={{ width: `${gen.progress}%`, backgroundColor: meta.bar }} />
            </div>
          </div>
        )}

        <select
          value={gen.modelSlug}
          onChange={(event) => {
            const nextSlug = event.target.value;
            const nextCaps = getVideoModelCapabilities(nextSlug);
            updateNodeData(id, {
              modelSlug: nextSlug,
              resolution: nextCaps.defaultParam,
              duration: nextCaps.durations.default,
              aspectRatio: nextCaps.supportsAspectRatio ? gen.aspectRatio ?? "adaptive" : "adaptive",
              generateAudio: nextCaps.family === "vidu" ? true : gen.generateAudio
            });
          }}
          disabled={running || completed}
          className="nodrag h-8 w-full rounded-md border border-border/60 bg-background px-2 text-xs"
        >
          {videoModels.map((model) => (
            <option key={model.slug} value={model.slug}>
              {model.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-1">
          <select
            value={gen.resolution}
            onChange={(event) => updateNodeData(id, { resolution: event.target.value })}
            disabled={running || completed}
            className="nodrag h-8 rounded-md border border-border/60 bg-background px-2 text-xs"
          >
            {caps.paramOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <div className="flex h-8 items-center rounded-md border border-border/60 bg-background px-2">
            <input
              type="number"
              min={caps.durations.min}
              max={caps.durations.max}
              step={1}
              value={gen.duration}
              onChange={(event) => updateNodeData(id, { duration: clampVideoDuration(gen.modelSlug, event.target.value) })}
              disabled={running || completed}
              className="nodrag w-full bg-transparent text-xs outline-none"
            />
            <span className="shrink-0 text-[10px] text-muted-foreground">秒</span>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground">{caps.labelParam} · 时长 {caps.durations.min}-{caps.durations.max}s</p>

        {caps.supportsAspectRatio && (
          <div className="space-y-1">
            <p className="text-[10px] text-muted-foreground">画面比例</p>
            <SeedanceRatioPicker
              value={(gen.aspectRatio ?? "adaptive") as SeedanceRatio}
              onChange={(value) => updateNodeData(id, { aspectRatio: value })}
              disabled={running || completed}
            />
          </div>
        )}

        {caps.supportsAudio && (
          <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <input
              type="checkbox"
              checked={gen.generateAudio === true}
              onChange={(event) => updateNodeData(id, { generateAudio: event.target.checked })}
              disabled={running || completed}
              className="nodrag"
            />
            {caps.family === "kling" ? "生成声音（sound on）" : "生成音频"}
          </label>
        )}

        {gen.error && <p className="rounded bg-destructive/10 p-1.5 text-[11px] text-destructive">{gen.error}</p>}

        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => runGeneration(id)}
            disabled={completed || running || (!ready && !failed)}
            className={cn(
              "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-all",
              completed && "cursor-not-allowed bg-muted text-muted-foreground",
              running && "cursor-not-allowed bg-muted text-muted-foreground",
              failed && ready && "border border-destructive/60 bg-destructive/10 text-destructive hover:bg-destructive/20",
              ready && !running && !completed && !failed && "bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:shadow-lg"
            )}
          >
            {running ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {status === "QUEUED" ? "排队中…" : "生成中…"}
              </>
            ) : completed ? (
              <>
                <CheckCircle className="h-3.5 w-3.5" /> 已完成
              </>
            ) : failed ? (
              <>
                <AlertCircle className="h-3.5 w-3.5" /> 重试
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> 生成
              </>
            )}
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
      <Handle type="source" position={Position.Bottom} className="!h-3 !w-3 !border-2 !border-background !bg-sky-400" style={{ backgroundColor: "#38bdf8" }} />
    </BaseNode>
  );
}

export const GenerationNode = memo(GenerationNodeComponent);
