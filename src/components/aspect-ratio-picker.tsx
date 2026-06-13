"use client";

import { ASPECT_RATIOS, type AspectRatio } from "@/lib/models/aspect-ratio";
import { cn } from "@/lib/utils";

type Props = {
  value: AspectRatio;
  onChange: (value: AspectRatio) => void;
  disabled?: boolean;
  className?: string;
};

export function AspectRatioPicker({ value, onChange, disabled, className }: Props) {
  return (
    <div className={cn("grid grid-cols-4 gap-1.5", className)}>
      {ASPECT_RATIOS.map((item) => {
        const active = value === item.value;
        const boxW = 28;
        const boxH = Math.round((boxW * item.h) / item.w);
        return (
          <button
            key={item.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(item.value)}
            className={cn(
              "nodrag flex flex-col items-center gap-1 rounded-md border px-1 py-1.5 transition-colors",
              active ? "border-primary bg-primary/10 ring-1 ring-primary/40" : "border-border/60 hover:border-border",
              disabled && "opacity-50"
            )}
          >
            <span
              className={cn("block rounded-sm border-2", active ? "border-primary bg-primary/20" : "border-muted-foreground/50 bg-muted/60")}
              style={{ width: boxW, height: Math.min(boxH, 44) }}
            />
            <span className="text-[10px] leading-none text-muted-foreground">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
