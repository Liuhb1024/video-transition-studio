"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROMPT_CATEGORIES, DIFFICULTY_LABELS } from "./prompt-library/constants";
import { useTemplates } from "./use-canvas-data";
import { DRAG_MIME, type DragPayload } from "./types";
import { MODEL_PROMPT_TIPS, TEMPLATE_CATEGORY_TO_ASSET, TRANSITION_PROMPT_FORMULA, assetCategoryLabel } from "@/lib/transition-prompt/guide";
import { PROMPT_CONNECT_GUIDE } from "@/lib/transition-prompt/connect-guide";
import { usePromptTextPreview } from "@/components/prompt-text-preview";

type PromptRow = {
  key: string;
  variant: "full" | "skeleton";
  refId: string;
  title: string;
  category: string;
  promptText: string;
  difficulty?: string;
};

function onDragStart(event: React.DragEvent, payload: DragPayload) {
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
}

export function TransitionPromptPanel() {
  const [category, setCategory] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [variantFilter, setVariantFilter] = useState<"all" | "full" | "skeleton">("full");
  const [search, setSearch] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const { openPromptPreview } = usePromptTextPreview();

  const templates = useTemplates();
  const assetsQuery = useQuery({
    queryKey: ["prompt-assets-library"],
    queryFn: async () => {
      const res = await fetch("/api/prompt-assets");
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{
        prompts: Array<{ id: string; title: string; promptZh: string; category: string; difficulty: string }>;
        total: number;
      }>;
    },
    staleTime: 60_000
  });

  const items = useMemo(() => {
    const rows: PromptRow[] = [];
    const q = search.trim().toLowerCase();

    for (const template of templates.data ?? []) {
      const assetCat = TEMPLATE_CATEGORY_TO_ASSET[template.category] ?? "cinematic";
      if (variantFilter === "full") continue;
      if (category !== "all" && assetCat !== category) continue;
      if (q && !`${template.name} ${template.description}`.toLowerCase().includes(q)) continue;
      rows.push({
        key: `sk-${template.id}`,
        variant: "skeleton",
        refId: template.id,
        title: `${template.name} · 骨架`,
        category: assetCat,
        promptText: template.promptTemplate
      });
    }

    for (const prompt of assetsQuery.data?.prompts ?? []) {
      if (variantFilter === "skeleton") continue;
      if (category !== "all" && prompt.category !== category) continue;
      if (difficulty !== "all" && prompt.difficulty !== difficulty) continue;
      if (q && !`${prompt.title} ${prompt.promptZh}`.toLowerCase().includes(q)) continue;
      rows.push({
        key: `full-${prompt.id}`,
        variant: "full",
        refId: prompt.id,
        title: prompt.title,
        category: prompt.category,
        promptText: prompt.promptZh,
        difficulty: DIFFICULTY_LABELS[prompt.difficulty] ?? prompt.difficulty
      });
    }

    return rows;
  }, [assetsQuery.data?.prompts, category, difficulty, search, templates.data, variantFilter]);

  const skeletonCount = items.filter((item) => item.variant === "skeleton").length;
  const fullCount = items.filter((item) => item.variant === "full").length;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
        <div className="rounded-md border border-cyan-500/50 bg-cyan-950/40 px-2 py-1.5 leading-5 text-foreground">
          <p className="font-bold">{PROMPT_CONNECT_GUIDE.full.badge}</p>
          <p className="text-foreground/85">{PROMPT_CONNECT_GUIDE.full.target}</p>
        </div>
        <div className="rounded-md border border-violet-500/50 bg-violet-950/40 px-2 py-1.5 leading-5 text-foreground">
          <p className="font-bold">{PROMPT_CONNECT_GUIDE.skeleton.badge}</p>
          <p className="text-foreground/85">{PROMPT_CONNECT_GUIDE.skeleton.target}</p>
        </div>
      </div>

      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => setVariantFilter("full")}
          className={cn(
            "flex-1 rounded-md px-2 py-1 text-[10px] font-medium",
            variantFilter === "full" ? "bg-cyan-600 text-white" : "bg-muted/80 text-foreground/80"
          )}
        >
          完整 → VLM
        </button>
        <button
          type="button"
          onClick={() => setVariantFilter("skeleton")}
          className={cn(
            "flex-1 rounded-md px-2 py-1 text-[10px] font-medium",
            variantFilter === "skeleton" ? "bg-violet-600 text-white" : "bg-muted/80 text-foreground/80"
          )}
        >
          骨架 → LLM
        </button>
        <button
          type="button"
          onClick={() => setVariantFilter("all")}
          className={cn(
            "rounded-md px-2 py-1 text-[10px]",
            variantFilter === "all" ? "bg-primary text-primary-foreground" : "bg-muted/80 text-foreground/80"
          )}
        >
          全部
        </button>
      </div>

      <button
        type="button"
        onClick={() => setGuideOpen((v) => !v)}
        className="w-full rounded-md border border-violet-500/40 bg-violet-950/30 px-2 py-1.5 text-left text-[11px] leading-5 text-foreground"
      >
        {guideOpen ? "▾" : "▸"} 专业写法 · Kling / Vidu / Seedance
      </button>
      {guideOpen && (
        <div className="space-y-2 rounded-md border border-border/50 bg-muted/40 p-2 text-[11px] leading-5 text-foreground/90">
          <p className="font-medium text-foreground">{TRANSITION_PROMPT_FORMULA}</p>
          {MODEL_PROMPT_TIPS.map((item) => (
            <p key={item.model}>
              <span className="text-foreground">{item.model}：</span>
              {item.tips}
            </p>
          ))}
        </div>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="搜索转场 Prompt…"
          className="h-8 w-full rounded-md border border-border/60 bg-background pl-7 pr-2 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn("rounded px-1.5 py-0.5 text-[10px]", category === "all" ? "bg-primary text-primary-foreground" : "bg-muted/80 text-foreground/80")}
        >
          全部
        </button>
        {PROMPT_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setCategory(cat.key)}
            className={cn("rounded px-1.5 py-0.5 text-[10px]", category === cat.key ? "bg-primary text-primary-foreground" : "bg-muted/80 text-foreground/80")}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        {(["all", "easy", "medium", "hard"] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficulty(level)}
            className={cn("rounded px-1.5 py-0.5 text-[10px]", difficulty === level ? "bg-amber-600/50 text-amber-50" : "bg-muted/80 text-foreground/80")}
          >
            {level === "all" ? "全部难度" : DIFFICULTY_LABELS[level]}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-foreground/75">
        {assetsQuery.isLoading ? "加载中…" : `${fullCount} 条完整 · ${skeletonCount} 条骨架`}
      </p>

      <div className="max-h-64 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.key}
            draggable
            onDragStart={(event) =>
              onDragStart(event, {
                type: "transition-prompt",
                variant: item.variant,
                refId: item.refId,
                title: item.title,
                category: item.category,
                promptText: item.promptText,
                difficulty: item.difficulty
              })
            }
            onDoubleClick={(event) => {
              event.preventDefault();
              openPromptPreview({
                title: item.title,
                text: item.promptText,
                badge: `${assetCategoryLabel(item.category)} · ${item.variant === "skeleton" ? "骨架" : item.difficulty ?? "完整"}`
              });
            }}
            className={cn(
              "cursor-grab rounded-md border px-2.5 py-2 hover:border-violet-400/60",
              item.variant === "skeleton"
                ? "border-violet-500/50 bg-violet-500/10"
                : "border-cyan-500/40 bg-cyan-500/5"
            )}
            title="双击预览全文"
          >
            <div className="flex items-start justify-between gap-1">
              <p className="text-xs font-medium leading-4">{item.title}</p>
              <span
                className={cn(
                  "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold",
                  item.variant === "skeleton" ? "bg-violet-600 text-white" : "bg-cyan-600 text-white"
                )}
              >
                {item.variant === "skeleton" ? PROMPT_CONNECT_GUIDE.skeleton.short : PROMPT_CONNECT_GUIDE.full.short}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-foreground/80">{item.promptText}</p>
          </div>
        ))}
        {!assetsQuery.isLoading && items.length === 0 && (
          <p className="py-4 text-center text-[11px] text-muted-foreground">无匹配 Prompt</p>
        )}
      </div>

      <p className="text-[10px] leading-4 text-muted-foreground">
        默认筛「完整 → VLM」· 双击预览 · 拖到画布看节点内连线说明
      </p>
    </div>
  );
}
