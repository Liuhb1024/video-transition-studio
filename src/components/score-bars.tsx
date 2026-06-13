import { evaluationLabel } from "@/lib/i18n/labels";

export function ScoreBars({ evaluation }: { evaluation: unknown }) {
  const dimensions = typeof evaluation === "object" && evaluation && "dimensions" in evaluation
    ? (evaluation as { dimensions?: Record<string, number> }).dimensions
    : undefined;

  if (!dimensions) return null;

  return (
    <div className="space-y-2">
      {Object.entries(dimensions).map(([key, value]) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>{evaluationLabel(key)}</span>
            <span>{value.toFixed(1)}</span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-accent" style={{ width: `${Math.min(100, value * 10)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
