"use client";

import { useState } from "react";
import { BookOpen, Brain, Clapperboard, Eye, Film, ImageIcon, ScanSearch, Sparkles, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROMPT_CONNECT_GUIDE } from "@/lib/transition-prompt/connect-guide";
import { I2V_FLOW_GUIDE } from "@/lib/transition-prompt/i2v-flow-guide";

type PathKey = "transition" | "reference" | "i2v";
type NodeKey = "frames" | "full" | "skeleton" | "vlm" | "gen" | "ref" | "analyze" | "llm" | "i2v" | "i2vTpl" | "asset";

const NODE_META: Record<NodeKey, { label: string; icon: React.ReactNode; color: string; hint: string }> = {
  asset: {
    label: "素材·尾帧",
    icon: <ImageIcon className="h-3.5 w-3.5" />,
    color: "border-emerald-500 bg-emerald-900/60 text-emerald-50",
    hint: "上传定妆图 → 素材节点切换「尾帧」→ 同时连 I2V「单帧」与生成「尾帧素材」"
  },
  i2vTpl: {
    label: "I2V 库",
    icon: <Film className="h-3.5 w-3.5" />,
    color: "border-orange-500 bg-orange-900/60 text-orange-50",
    hint: "侧栏「I2V Prompt 库」拖一条（太极/运镜/武术）→ 连 I2V 左「Prompt 模板」"
  },
  i2v: {
    label: "I2V",
    icon: <Clapperboard className="h-3.5 w-3.5" />,
    color: "border-orange-500 bg-orange-900/50 text-orange-50",
    hint: "左：单帧(必填) + 模板(推荐) → 点「分析单图」→ 右：连生成 Prompt"
  },
  frames: {
    label: "首尾帧",
    icon: <ImageIcon className="h-3.5 w-3.5" />,
    color: "border-emerald-500 bg-emerald-900/60 text-emerald-50",
    hint: "素材拖入画布 → 设为首帧 / 尾帧 → 连 VLM 左侧对应口"
  },
  full: {
    label: "完整 Prompt",
    icon: <BookOpen className="h-3.5 w-3.5" />,
    color: "border-cyan-500 bg-cyan-900/60 text-cyan-50",
    hint: PROMPT_CONNECT_GUIDE.full.when
  },
  skeleton: {
    label: "骨架",
    icon: <BookOpen className="h-3.5 w-3.5" />,
    color: "border-violet-500 bg-violet-900/60 text-violet-50",
    hint: PROMPT_CONNECT_GUIDE.skeleton.when
  },
  vlm: {
    label: "VLM",
    icon: <Eye className="h-3.5 w-3.5" />,
    color: "border-cyan-500 bg-cyan-900/50 text-cyan-50",
    hint: "首帧+尾帧(必填) + 完整 Prompt(推荐) → 生成 Prompt → 连生成"
  },
  gen: {
    label: "生成",
    icon: <Sparkles className="h-3.5 w-3.5" />,
    color: "border-sky-500 bg-sky-900/50 text-sky-50",
    hint: "I2V 模式：选「尾帧生视频」+ 尾帧素材 + Prompt 已连 → 点生成"
  },
  ref: {
    label: "参考视频",
    icon: <Video className="h-3.5 w-3.5" />,
    color: "border-orange-500 bg-orange-900/50 text-orange-50",
    hint: "上传抖音参考 → 连「视频分析」"
  },
  analyze: {
    label: "视频分析",
    icon: <ScanSearch className="h-3.5 w-3.5" />,
    color: "border-cyan-500 bg-cyan-900/40 text-foreground",
    hint: "分析完成 → 连 LLM 左侧「分析语料」"
  },
  llm: {
    label: "LLM",
    icon: <Brain className="h-3.5 w-3.5" />,
    color: "border-violet-500 bg-violet-900/50 text-violet-50",
    hint: "分析语料 + 骨架·模板 → 草稿 → 连 VLM「LLM」"
  }
};

function FlowNode({
  nodeKey,
  active,
  onSelect
}: {
  nodeKey: NodeKey;
  active: boolean;
  onSelect: (key: NodeKey) => void;
}) {
  const meta = NODE_META[nodeKey];
  return (
    <button
      type="button"
      onClick={() => onSelect(nodeKey)}
      className={cn(
        "flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition-all",
        meta.color,
        active && "ring-2 ring-white/80 scale-105 shadow-lg"
      )}
    >
      {meta.icon}
      {meta.label}
    </button>
  );
}

function EdgeLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-center text-[9px] font-medium leading-4 text-foreground/80">{children}</span>;
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 12" className={cn("h-3 w-6 shrink-0 text-foreground/60", className)} aria-hidden>
      <path d="M0 6h18M14 2l6 4-6 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowDown({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <svg viewBox="0 0 12 24" className="h-4 w-3 text-foreground/60" aria-hidden>
        <path d="M6 0v16M2 12l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label ? <EdgeLabel>{label}</EdgeLabel> : null}
    </div>
  );
}

function I2vSteps() {
  return (
    <ol className="space-y-1.5">
      {I2V_FLOW_GUIDE.steps.map((step) => (
        <li key={step.n} className="flex gap-2 text-[10px] leading-4">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-orange-600 text-[9px] font-bold text-white">
            {step.n}
          </span>
          <span>
            <span className="font-semibold text-foreground">{step.title}：</span>
            <span className="text-foreground/85">{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function ConnectionGuideVisual() {
  const [path, setPath] = useState<PathKey>("i2v");
  const [active, setActive] = useState<NodeKey>("i2v");

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => {
            setPath("i2v");
            setActive("i2v");
          }}
          className={cn(
            "rounded-md px-1.5 py-1.5 text-[10px] font-semibold leading-4",
            path === "i2v" ? "bg-orange-600 text-white" : "bg-muted/80 text-foreground/85"
          )}
        >
          图生视频
          <span className="block text-[9px] font-normal opacity-90">I2V · 单图动起来</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPath("transition");
            setActive("full");
          }}
          className={cn(
            "rounded-md px-1.5 py-1.5 text-[10px] font-semibold leading-4",
            path === "transition" ? "bg-cyan-600 text-white" : "bg-muted/80 text-foreground/85"
          )}
        >
          首尾帧转场
          <span className="block text-[9px] font-normal opacity-90">完整→VLM</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPath("reference");
            setActive("skeleton");
          }}
          className={cn(
            "rounded-md px-1.5 py-1.5 text-[10px] font-semibold leading-4",
            path === "reference" ? "bg-violet-600 text-white" : "bg-muted/80 text-foreground/85"
          )}
        >
          抄参考视频
          <span className="block text-[9px] font-normal opacity-90">骨架→LLM</span>
        </button>
      </div>

      {path === "i2v" && (
        <div className="rounded-md border border-orange-500/40 bg-orange-950/30 px-2 py-1.5 text-[10px] leading-4 text-foreground">
          <p className="font-semibold">{I2V_FLOW_GUIDE.oneLiner}</p>
          <p className="mt-0.5 text-foreground/80">
            <span className="text-orange-300">I2V</span>：{I2V_FLOW_GUIDE.vsTransition.i2v}
            <br />
            <span className="text-cyan-300">转场</span>：{I2V_FLOW_GUIDE.vsTransition.transition}
          </p>
        </div>
      )}

      <div className="rounded-lg border border-border/60 bg-muted/50 p-2.5">
        {path === "i2v" ? (
          <div className="space-y-2">
            <div className="flex flex-col items-center gap-1">
              <FlowNode nodeKey="asset" active={active === "asset"} onSelect={setActive} />
              <ArrowDown label="尾帧 → I2V「单帧」+ 生成「尾帧」" />
              <div className="flex items-center gap-1">
                <FlowNode nodeKey="i2vTpl" active={active === "i2vTpl"} onSelect={setActive} />
                <Arrow />
                <FlowNode nodeKey="i2v" active={active === "i2v"} onSelect={setActive} />
              </div>
              <EdgeLabel>侧栏 I2V 库 → I2V「Prompt 模板」</EdgeLabel>
              <ArrowDown label="I2V 右侧 → 生成 Prompt" />
              <FlowNode nodeKey="gen" active={active === "gen"} onSelect={setActive} />
              <EdgeLabel>生成选「尾帧生视频」→ 点生成</EdgeLabel>
            </div>
            <div className="border-t border-border/50 pt-2">
              <I2vSteps />
            </div>
          </div>
        ) : path === "transition" ? (
          <div className="flex flex-col items-center gap-1">
            <FlowNode nodeKey="frames" active={active === "frames"} onSelect={setActive} />
            <ArrowDown label="首帧+尾帧 → VLM" />
            <div className="flex flex-col items-center gap-0.5">
              <div className="flex items-center gap-1">
                <FlowNode nodeKey="full" active={active === "full"} onSelect={setActive} />
                <Arrow />
                <FlowNode nodeKey="vlm" active={active === "vlm"} onSelect={setActive} />
              </div>
              <EdgeLabel>侧栏转场库 → VLM「完整 Prompt」</EdgeLabel>
            </div>
            <ArrowDown label="VLM → 生成" />
            <FlowNode nodeKey="gen" active={active === "gen"} onSelect={setActive} />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <FlowNode nodeKey="ref" active={active === "ref"} onSelect={setActive} />
              <Arrow />
              <FlowNode nodeKey="analyze" active={active === "analyze"} onSelect={setActive} />
              <Arrow />
              <FlowNode nodeKey="llm" active={active === "llm"} onSelect={setActive} />
            </div>
            <EdgeLabel>侧栏骨架 → LLM「骨架·模板」</EdgeLabel>
            <ArrowDown label="LLM → VLM" />
            <div className="flex items-center gap-1">
              <FlowNode nodeKey="frames" active={active === "frames"} onSelect={setActive} />
              <Arrow />
              <FlowNode nodeKey="vlm" active={active === "vlm"} onSelect={setActive} />
            </div>
            <ArrowDown />
            <FlowNode nodeKey="gen" active={active === "gen"} onSelect={setActive} />
          </div>
        )}
      </div>

      <p className="min-h-[2.5rem] rounded-md border border-border/50 bg-card px-2 py-1.5 text-[11px] leading-5 text-foreground">
        {NODE_META[active].hint}
      </p>

      {path === "i2v" && (
        <ul className="space-y-0.5 text-[10px] leading-4 text-muted-foreground">
          {I2V_FLOW_GUIDE.tips.map((tip) => (
            <li key={tip}>· {tip}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
