"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clapperboard, Film, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Mode = "transition" | "i2v";

const modes: Record<
  Mode,
  { label: string; badge: string; title: string; copy: string; steps: string[]; accent: string }
> = {
  transition: {
    label: "首尾帧转场",
    badge: "221 条转场 Prompt",
    title: "两张关键帧，生成电影感转场",
    copy: "画布连线驱动：首帧 → 模板 → 生成 → 时间线导出，一条链路完成成片。",
    steps: ["上传首尾帧", "连转场模板", "Seedance 生成", "导出 MP4"],
    accent: "from-emerald-500/25 to-teal-600/10"
  },
  i2v: {
    label: "单帧生视频 I2V",
    badge: "220 条 I2V Prompt",
    title: "一张参考图，生成可控动态视频",
    copy: "武术运镜、景别机位、民俗英歌——侧栏 I2V 库一键填入，VLM 分析单图生成 Prompt。",
    steps: ["拖 I2V 节点", "连单帧素材", "选 Prompt 模板", "尾帧生视频"],
    accent: "from-violet-500/25 to-fuchsia-600/10"
  }
};

function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const total = Math.ceil(duration / 16);
    const timer = window.setInterval(() => {
      frame += 1;
      setValue(Math.round((target * frame) / total));
      if (frame >= total) window.clearInterval(timer);
    }, 16);
    return () => window.clearInterval(timer);
  }, [target, duration]);
  return value;
}

export function LandingHero({
  promptCount,
  primaryHref,
  primaryLabel
}: {
  promptCount: number;
  primaryHref: string;
  primaryLabel: string;
}) {
  const [mode, setMode] = useState<Mode>("i2v");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const count = useCountUp(promptCount);
  const active = modes[mode];

  return (
    <div className="grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
      <div className="soft-enter space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-2 text-sm text-primary shadow-sm backdrop-blur">
          <Sparkles className="h-4 w-4" />
          {count}+ Prompt 资产 · 转场 + I2V 双工作流
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(modes) as Mode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm transition-all",
                mode === key
                  ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "border-border/60 bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"
              )}
            >
              {modes[key].label}
            </button>
          ))}
        </div>

        <div className="space-y-5 transition-all duration-300">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{active.badge}</p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{active.title}</h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">{active.copy}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild size="default" className="shimmer-button h-12 px-6 shadow-xl shadow-primary/20">
            <Link href={primaryHref}>
              {primaryLabel} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 bg-card/70 backdrop-blur">
            <Link href="/templates">浏览模板库</Link>
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          {active.steps.map((step, index) => (
            <div
              key={step}
              className="motion-card rounded-xl border border-border/60 bg-card/70 p-4 backdrop-blur"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <p className="text-xs font-semibold text-primary">{String(index + 1).padStart(2, "0")}</p>
              <p className="mt-1 text-sm font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>

      <div
        className="soft-enter relative mx-auto w-full max-w-md lg:max-w-none"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setTilt({
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 8,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * -8
          });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border/60 bg-card/80 shadow-2xl shadow-foreground/10 backdrop-blur transition-transform duration-200"
          style={{ transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
          {mode === "transition" ? (
            <div className="relative grid h-full grid-rows-[1fr_auto_1fr] gap-3 p-5">
              <div className={cn("overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br p-4", active.accent)}>
                <p className="text-xs font-medium text-muted-foreground">首帧</p>
                <Film className="mt-6 h-8 w-8 text-primary/60" />
              </div>
              <div className="mx-auto flex w-fit items-center gap-2 rounded-full border bg-background/90 px-4 py-2 text-xs shadow-lg">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                柔光溶解 · 推镜 · 4s
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-fuchsia-600/10 p-4">
                <p className="text-xs font-medium text-muted-foreground">尾帧</p>
                <Clapperboard className="ml-auto mt-6 h-8 w-8 text-accent/70" />
              </div>
            </div>
          ) : (
            <div className="relative flex h-full flex-col justify-between p-5">
              <div className={cn("rounded-2xl border border-white/10 bg-gradient-to-br p-5", active.accent)}>
                <p className="text-xs text-muted-foreground">参考单帧</p>
                <div className="mt-8 flex h-32 items-center justify-center rounded-xl border border-dashed border-primary/30 bg-background/40">
                  <Sparkles className="h-10 w-10 text-primary/50" />
                </div>
              </div>
              <div className="space-y-2 rounded-2xl border bg-background/80 p-4 text-xs">
                <p className="font-medium text-primary">I2V Prompt 已就绪</p>
                <p className="text-muted-foreground">Slow dolly in, subject holds pose, fabric sways gently…</p>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-primary" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
