"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadCanvasState, parseCanvasState, type PersistedCanvas } from "@/features/canvas/persistence";
import { cn } from "@/lib/utils";

const CanvasPreview = dynamic(
  () => import("@/features/canvas/canvas-preview").then((mod) => mod.CanvasPreview),
  {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse bg-gradient-to-br from-muted/70 via-background to-muted/30" />
  }
);

type Props = {
  id: string;
  name: string;
  description?: string | null;
  aspectRatio: string;
  framePairCount: number;
  updatedAt: string | Date;
  canvasState?: unknown;
  onDelete?: () => void;
  className?: string;
};

function resolvePreviewCanvas(projectId: string, serverCanvas: unknown): PersistedCanvas | null {
  const fromServer = parseCanvasState(serverCanvas);
  if (fromServer?.nodes.length) return fromServer;
  const fromLocal = loadCanvasState(projectId);
  if (fromLocal?.nodes.length) return fromLocal;
  return null;
}

function PreviewPlaceholder() {
  return <div className="h-full w-full animate-pulse bg-gradient-to-br from-muted/70 via-background to-muted/30" />;
}

export function ProjectCard({
  id,
  name,
  description,
  aspectRatio,
  framePairCount,
  updatedAt,
  canvasState,
  onDelete,
  className
}: Props) {
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState<PersistedCanvas | null>(null);
  const [updatedLabel, setUpdatedLabel] = useState("");

  useEffect(() => {
    setPreview(resolvePreviewCanvas(id, canvasState));
    setReady(true);
  }, [id, canvasState]);

  useEffect(() => {
    setUpdatedLabel(formatDistanceToNow(new Date(updatedAt), { addSuffix: true, locale: zhCN }));
  }, [updatedAt]);

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/60 bg-card/80 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg",
        className
      )}
    >
      <Link href={`/projects/${id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-border/40 bg-background">
          {!ready ? (
            <PreviewPlaceholder />
          ) : preview ? (
            <CanvasPreview
              nodes={preview.nodes}
              edges={preview.edges}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-muted/60 via-background to-muted/30 text-sm text-muted-foreground">
              暂无画布
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-90" />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-border/50 bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-lg backdrop-blur transition-all group-hover:opacity-100">
            打开画布 <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-medium group-hover:text-primary">{name}</h3>
            <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{aspectRatio}</span>
          </div>
          <p className="line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-muted-foreground">{description || "暂无描述"}</p>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{framePairCount} 组首尾帧</span>
            <span suppressHydrationWarning>{updatedLabel || "—"}</span>
          </div>
        </div>
      </Link>
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-8 w-8 bg-background/80 opacity-0 backdrop-blur transition-opacity hover:text-destructive group-hover:opacity-100"
          onClick={(event) => {
            event.preventDefault();
            onDelete();
          }}
          aria-label="删除项目"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </article>
  );
}
