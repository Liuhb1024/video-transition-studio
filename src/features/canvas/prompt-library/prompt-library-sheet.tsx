"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lightbulb, Search, Sparkles, Video } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import { DIFFICULTY_COLORS, DIFFICULTY_LABELS, PROMPT_CATEGORIES } from "./constants";
import { VideoAnalyzePanel } from "./video-analyze-panel";
import type { ApplyPromptPayload, PromptAsset, PromptAssetsResponse } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onApply: (payload: ApplyPromptPayload) => boolean;
};

function normalizeTags(tags: unknown) {
  return Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === "string") : [];
}

export function PromptLibrarySheet({ open, onOpenChange, projectId, onApply }: Props) {
  const [tab, setTab] = useState<"library" | "analyze">("library");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["prompt-assets"],
    queryFn: async () => {
      const res = await fetch("/api/prompt-assets");
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<PromptAssetsResponse>;
    },
    enabled: open,
    staleTime: 60_000
  });

  const filtered = useMemo(() => {
    let list = data?.prompts ?? [];
    if (activeCategory) list = list.filter((item) => item.category === activeCategory);
    const query = search.trim().toLowerCase();
    if (!query) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.promptZh.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        normalizeTags(item.tags).some((tag) => tag.toLowerCase().includes(query))
    );
  }, [activeCategory, data?.prompts, search]);

  const handleApply = async (prompt: PromptAsset | ApplyPromptPayload) => {
    const payload: ApplyPromptPayload = {
      title: prompt.title,
      promptZh: prompt.promptZh,
      source: "source" in prompt && prompt.source ? prompt.source : "library"
    };
    if ("id" in prompt) {
      try {
        await fetch(`/api/prompt-assets/${prompt.id}/apply`, { method: "POST" });
      } catch {
        // usage count is best-effort
      }
    }
    const ok = onApply(payload);
    if (!ok) {
      showToast.warning("请先在画布上选中一个「LLM Prompt」或「VLM 转场 Prompt」节点");
      return;
    }
    showToast.success(`已应用「${payload.title}」`);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-[min(100vw,560px)] flex-col p-0 sm:max-w-[560px]">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-400" />
            Prompt 工作台
          </SheetTitle>
          <div className="mt-3 flex gap-1 rounded-lg bg-muted/50 p-1">
            <button
              type="button"
              onClick={() => setTab("library")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                tab === "library" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              灵感库
            </button>
            <button
              type="button"
              onClick={() => setTab("analyze")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                tab === "analyze" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Video className="h-3.5 w-3.5" />
              视频分析
            </button>
          </div>
        </SheetHeader>

        {tab === "analyze" ? (
          <ScrollArea className="flex-1">
            <VideoAnalyzePanel projectId={projectId} onApply={(payload) => void handleApply(payload)} />
          </ScrollArea>
        ) : (
          <>
            <div className="border-b px-5 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索转场效果、标签、描述…"
                  className="pl-9"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="flex min-h-0 flex-1 overflow-hidden">
              <div className="w-[132px] shrink-0 space-y-1 overflow-y-auto border-r p-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className={cn(
                    "w-full rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                    !activeCategory ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted/60"
                  )}
                >
                  全部 ({data?.total ?? 0})
                </button>
                {PROMPT_CATEGORIES.map((category) => (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setActiveCategory(category.key)}
                    className={cn(
                      "w-full rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                      activeCategory === category.key ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted/60"
                    )}
                  >
                    <span className="mr-1">{category.icon}</span>
                    {category.label}
                    <span className="ml-1 text-[10px] text-muted-foreground">
                      ({data?.grouped?.[category.key]?.length ?? 0})
                    </span>
                  </button>
                ))}
              </div>
              <ScrollArea className="flex-1">
                <div className="space-y-3 p-4">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="skeleton-block h-[108px] rounded-xl" />
                    ))
                  ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                      <Search className="mb-2 h-8 w-8 opacity-50" />
                      <p className="text-sm">没有匹配的 Prompt</p>
                    </div>
                  ) : (
                    filtered.map((prompt) => (
                      <PromptCard key={prompt.id} prompt={prompt} onApply={() => void handleApply(prompt)} />
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function PromptCard({ prompt, onApply }: { prompt: PromptAsset; onApply: () => void }) {
  const tags = normalizeTags(prompt.tags).slice(0, 4);
  const difficultyClass = DIFFICULTY_COLORS[prompt.difficulty] ?? DIFFICULTY_COLORS.medium;

  return (
    <article className="rounded-xl border border-border/60 bg-card/80 p-4 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h4 className="truncate text-sm font-medium">{prompt.title}</h4>
            <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", difficultyClass)}>
              {DIFFICULTY_LABELS[prompt.difficulty] ?? prompt.difficulty}
            </span>
          </div>
          <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{prompt.description}</p>
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="h-5 px-1.5 text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <Button size="sm" variant="outline" className="h-8 shrink-0 text-xs" onClick={onApply}>
          应用
        </Button>
      </div>
      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">预览 Prompt</summary>
        <pre className="mt-2 max-h-[200px] overflow-y-auto whitespace-pre-wrap rounded-lg bg-muted/40 p-3 text-xs leading-relaxed">
          {prompt.promptZh}
        </pre>
      </details>
    </article>
  );
}
