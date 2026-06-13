"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { DIFFICULTY_LABELS } from "./prompt-library/constants";
import { I2V_FILTER_GROUPS, matchI2vGroup } from "./prompt-library/i2v-categories";
import { DRAG_MIME, type DragPayload } from "./types";
import { I2V_PROMPT_FORMULA, MODEL_I2V_TIPS, assetCategoryLabel } from "@/lib/transition-prompt/guide";
import { I2V_FLOW_GUIDE } from "@/lib/transition-prompt/i2v-flow-guide";
import { I2V_CONNECT_GUIDE } from "@/lib/transition-prompt/connect-guide";
import { usePromptTextPreview } from "@/components/prompt-text-preview";

function onDragStart(event: React.DragEvent, payload: DragPayload) {
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
}

export function I2vPromptPanel() {
  const [group, setGroup] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const { openPromptPreview } = usePromptTextPreview();

  const assetsQuery = useQuery({
    queryKey: ["prompt-assets-library", "i2v"],
    queryFn: async () => {
      const res = await fetch("/api/prompt-assets?category=i2v");
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{
        prompts: Array<{ id: string; title: string; promptZh: string; category: string; difficulty: string; tags: string[] }>;
        total: number;
      }>;
    },
    staleTime: 60_000
  });

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (assetsQuery.data?.prompts ?? []).filter((prompt) => {
      if (!matchI2vGroup(prompt.tags ?? [], group)) return false;
      if (difficulty !== "all" && prompt.difficulty !== difficulty) return false;
      if (q && !`${prompt.title} ${prompt.promptZh} ${(prompt.tags ?? []).join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [assetsQuery.data?.prompts, difficulty, group, search]);

  return (
    <div className="space-y-2">
      <div className="rounded-md border border-orange-500/60 bg-gradient-to-b from-orange-950/50 to-orange-950/20 px-2.5 py-2">
        <p className="text-[11px] font-bold text-orange-100">30 秒上手 I2V</p>
        <ol className="mt-1 space-y-0.5">
          {I2V_FLOW_GUIDE.steps.map((s) => (
            <li key={s.n} className="text-[10px] leading-4 text-foreground/90">
              <span className="font-bold text-orange-400">{s.n}.</span> {s.title} — {s.body}
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-md border border-orange-500/40 bg-orange-950/30 px-2 py-1.5 text-[10px] leading-4 text-foreground">
        <p className="font-semibold">{I2V_CONNECT_GUIDE.template.badge} 拖到这里 → 画布 I2V 节点「Prompt 模板」</p>
      </div>

      <button
        type="button"
        onClick={() => setGuideOpen((v) => !v)}
        className="w-full rounded-md border border-orange-500/40 bg-orange-950/30 px-2 py-1.5 text-left text-[11px] leading-5 text-foreground"
      >
        {guideOpen ? "▾" : "▸"} I2V 写法 · Kling / Vidu / Seedance
      </button>
      {guideOpen && (
        <div className="space-y-2 rounded-md border border-border/50 bg-muted/40 p-2 text-[11px] leading-5 text-foreground/90">
          <p className="font-medium text-foreground">{I2V_PROMPT_FORMULA}</p>
          {MODEL_I2V_TIPS.map((item) => (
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
          placeholder="搜索 I2V Prompt…"
          className="h-8 w-full rounded-md border border-border/60 bg-background pl-7 pr-2 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {I2V_FILTER_GROUPS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setGroup(item.key)}
            className={cn("rounded px-1.5 py-0.5 text-[10px]", group === item.key ? "bg-orange-600 text-white" : "bg-muted/80 text-foreground/80")}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        {(["all", "easy", "medium", "hard"] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficulty(level)}
            className={cn("rounded px-1.5 py-0.5 text-[10px]", difficulty === level ? "bg-orange-600/50 text-orange-50" : "bg-muted/80 text-foreground/80")}
          >
            {level === "all" ? "全部难度" : DIFFICULTY_LABELS[level]}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-foreground/75">{assetsQuery.isLoading ? "加载中…" : `${items.length} 条 I2V Prompt`}</p>

      <div className="max-h-64 space-y-1 overflow-y-auto">
        {items.map((prompt) => (
          <div
            key={prompt.id}
            draggable
            onDragStart={(event) =>
              onDragStart(event, {
                type: "transition-prompt",
                variant: "full",
                refId: prompt.id,
                title: prompt.title,
                category: "i2v",
                promptText: prompt.promptZh,
                difficulty: DIFFICULTY_LABELS[prompt.difficulty] ?? prompt.difficulty
              })
            }
            onDoubleClick={(event) => {
              event.preventDefault();
              openPromptPreview({
                title: prompt.title,
                text: prompt.promptZh,
                badge: `${assetCategoryLabel("i2v")} · ${DIFFICULTY_LABELS[prompt.difficulty] ?? "完整"}`
              });
            }}
            className="cursor-grab rounded-md border border-orange-500/40 bg-orange-500/5 px-2.5 py-2 hover:border-orange-400/60"
            title="双击预览全文"
          >
            <div className="flex items-start justify-between gap-1">
              <p className="text-xs font-medium leading-4">{prompt.title}</p>
              <span className="shrink-0 rounded bg-orange-600 px-1.5 py-0.5 text-[9px] font-bold text-white">{I2V_CONNECT_GUIDE.template.short}</span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-foreground/80">{prompt.promptZh}</p>
            {prompt.tags?.length ? (
              <p className="mt-1 line-clamp-1 text-[9px] text-orange-300/90">{(prompt.tags ?? []).slice(0, 4).join(" · ")}</p>
            ) : null}
          </div>
        ))}
        {!assetsQuery.isLoading && items.length === 0 && (
          <p className="py-4 text-center text-[11px] text-muted-foreground">无匹配 Prompt</p>
        )}
      </div>

      <p className="text-[10px] leading-4 text-muted-foreground">拖到 I2V 节点「Prompt 模板」口 · 双击预览</p>
    </div>
  );
}
