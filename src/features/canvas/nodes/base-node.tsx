import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type CanvasNodeType = "asset" | "template" | "reference-video" | "video-analyze" | "llm-prompt" | "effect-prompt" | "transition-prompt" | "vlm-prompt" | "i2v-prompt" | "generation" | "result";

type BaseNodeProps = React.HTMLAttributes<HTMLDivElement> & {
  selected?: boolean;
  accent?: string;
  nodeType?: CanvasNodeType;
};

const colorSchemes = {
  asset: "border-emerald-400/60",
  template: "border-violet-400/60",
  "reference-video": "border-orange-400/60",
  "video-analyze": "border-cyan-400/60",
  "llm-prompt": "border-violet-400/60",
  "effect-prompt": "border-amber-400/60",
  "transition-prompt": "border-violet-400/60",
  "vlm-prompt": "border-cyan-400/60",
  "i2v-prompt": "border-orange-400/60",
  generation: "border-sky-400/60",
  result: "border-amber-400/60"
} as const;

const accentColors = {
  asset: "bg-emerald-400",
  template: "bg-violet-400",
  "reference-video": "bg-orange-400",
  "video-analyze": "bg-cyan-400",
  "llm-prompt": "bg-violet-400",
  "effect-prompt": "bg-amber-400",
  "transition-prompt": "bg-violet-400",
  "vlm-prompt": "bg-cyan-400",
  "i2v-prompt": "bg-orange-400",
  generation: "bg-sky-400",
  result: "bg-amber-400"
} as const;

export const BaseNode = forwardRef<HTMLDivElement, BaseNodeProps>(function BaseNode(
  { className, selected, accent, nodeType, children, ...props },
  ref
) {
  const colorScheme = nodeType ? colorSchemes[nodeType] : "border-border/70";
  const accentColor = nodeType ? accentColors[nodeType] : "";

  return (
    <div
      ref={ref}
      className={cn(
        "w-56 overflow-hidden rounded-xl border bg-card/95 text-card-foreground shadow-lg shadow-foreground/10 backdrop-blur transition-all duration-300",
        "hover:-translate-y-1 hover:shadow-2xl hover:shadow-foreground/15",
        selected ? "border-primary ring-2 ring-primary scale-[1.02]" : colorScheme,
        className
      )}
      {...props}
    >
      {accent ? <div className="h-1 w-full" style={{ background: accent }} /> : <div className={cn("h-1 w-full", accentColor)} />}
      {children}
    </div>
  );
});

export function NodeHeader({ icon, title, subtitle }: { icon?: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
      {icon}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-tight">{title}</p>
        {subtitle && <p className="truncate text-[11px] text-foreground/70">{subtitle}</p>}
      </div>
    </div>
  );
}
