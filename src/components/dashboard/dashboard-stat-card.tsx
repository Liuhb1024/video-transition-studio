import { cn } from "@/lib/utils";

type Tone = "blue" | "green" | "amber" | "rose";

const tones: Record<Tone, { bar: string; bg: string; text: string }> = {
  blue: { bar: "bg-sky-500", bg: "from-sky-500/10 to-card", text: "text-sky-400" },
  green: { bar: "bg-emerald-500", bg: "from-emerald-500/10 to-card", text: "text-emerald-400" },
  amber: { bar: "bg-amber-500", bg: "from-amber-500/10 to-card", text: "text-amber-400" },
  rose: { bar: "bg-rose-500", bg: "from-rose-500/10 to-card", text: "text-rose-400" }
};

type Props = {
  title: string;
  tone: Tone;
  items: Array<{ label: string; value: string; hint?: string }>;
  action?: React.ReactNode;
  sparkline?: number[];
  className?: string;
};

export function DashboardStatCard({ title, tone, items, action, sparkline, className }: Props) {
  const t = tones[tone];
  const max = Math.max(...(sparkline ?? [1]), 1);

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br shadow-sm", t.bg, className)}>
      <div className={cn("flex items-center justify-between px-4 py-2", t.bar, "text-white")}>
        <span className="text-xs font-semibold">{title}</span>
        {action}
      </div>
      <div className="space-y-3 p-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] text-muted-foreground">{item.label}</p>
              <p className="text-xl font-semibold tracking-tight">{item.value}</p>
              {item.hint ? <p className="text-[10px] text-muted-foreground">{item.hint}</p> : null}
            </div>
          </div>
        ))}
        {sparkline && sparkline.length > 0 && (
          <div className="flex h-8 items-end gap-0.5 pt-1">
            {sparkline.map((v, i) => (
              <div
                key={i}
                className={cn("flex-1 rounded-t-sm opacity-80", t.bar)}
                style={{ height: `${Math.max(12, (v / max) * 100)}%` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
