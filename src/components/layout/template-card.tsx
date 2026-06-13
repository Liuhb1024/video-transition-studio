import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { categoryLabel } from "@/lib/i18n/labels";
import { getTemplateVisual } from "@/lib/templates/visual";

type Props = {
  id: string;
  name: string;
  category: string;
  description?: string | null;
  parameterCount?: number;
  href?: string;
  compact?: boolean;
};

export function TemplateCard({ id, name, category, description, parameterCount = 3, href, compact }: Props) {
  const visual = getTemplateVisual(category);
  const link = href ?? `/templates/${id}`;

  return (
    <Link
      href={link}
      className={cn(
        "group block overflow-hidden rounded-xl border border-border/60 bg-card/80 transition-all hover:-translate-y-0.5 hover:shadow-lg",
        compact && "rounded-lg"
      )}
    >
      <div className={cn("relative overflow-hidden bg-gradient-to-br", visual.gradient, compact ? "h-24" : "h-36")}>
        <div className="absolute inset-0 surface-grid opacity-40" />
        <div className="absolute left-4 top-4 text-2xl">{visual.icon}</div>
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-background/80 to-transparent" />
        <Badge variant="secondary" className="absolute bottom-3 left-3 text-[10px]">
          {categoryLabel(category)}
        </Badge>
      </div>
      <div className={cn("space-y-2", compact ? "p-3" : "p-4")}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={cn("font-medium group-hover:text-primary", compact ? "text-sm" : "text-base")}>{name}</h3>
          <ArrowRight className={cn("shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
        </div>
        {!compact && (
          <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-6 text-muted-foreground">{description || "适用于首尾帧转场场景。"}</p>
        )}
        <p className="text-[11px] text-muted-foreground">{parameterCount} 个可调参数</p>
      </div>
    </Link>
  );
}
