"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { TemplateCard } from "@/components/layout/template-card";
import { categoryLabel } from "@/lib/i18n/labels";
import { getTemplateVisual } from "@/lib/templates/visual";
import { cn } from "@/lib/utils";

export type TemplateSummary = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description?: string | null;
  promptTemplate: string;
  parameters: unknown;
};

type Props = {
  templates: TemplateSummary[];
};

function parameterCount(parameters: unknown) {
  return Array.isArray(parameters) ? parameters.length : 0;
}

export function TemplatesGallery({ templates }: Props) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const categories = [...new Set(templates.map((item) => item.category))];
  const filtered = activeCategory ? templates.filter((item) => item.category === activeCategory) : templates;

  return (
    <div className="space-y-8">
      <PageHeader
        title="模板库"
        description="8 种内置转场配方。在画布中将模板节点连到生成任务，或配合 Prompt 灵感库快速开跑。"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs transition-colors",
            !activeCategory ? "border-primary bg-primary/10 text-primary" : "border-border/60 text-muted-foreground hover:text-foreground"
          )}
        >
          全部 ({templates.length})
        </button>
        {categories.map((category) => {
          const visual = getTemplateVisual(category);
          const count = templates.filter((item) => item.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                activeCategory === category
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {visual.icon} {categoryLabel(category)} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((template) => (
          <TemplateCard
            key={template.id}
            id={template.id}
            name={template.name}
            category={template.category}
            description={template.description}
            parameterCount={parameterCount(template.parameters)}
          />
        ))}
      </div>
    </div>
  );
}

export function TemplateDetailView({ template }: { template: TemplateSummary }) {
  const router = useRouter();
  const visual = getTemplateVisual(template.category);
  const params = Array.isArray(template.parameters) ? template.parameters : [];

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/80">
        <div className={cn("relative h-48 bg-gradient-to-br", visual.gradient)}>
          <div className="absolute inset-0 surface-grid opacity-40" />
          <div className="absolute left-6 top-6 text-4xl">{visual.icon}</div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background to-transparent p-6 pt-16">
            <p className="text-sm text-muted-foreground">{categoryLabel(template.category)}</p>
            <h1 className="text-3xl font-semibold">{template.name}</h1>
          </div>
        </div>
        <div className="space-y-6 p-6">
          <p className="max-w-3xl text-muted-foreground">{template.description || "适用于需要高还原度首尾帧转场的场景。"}</p>
          <div className="flex flex-wrap gap-2">
            {params.slice(0, 4).map((param) => {
              if (!param || typeof param !== "object" || !("label" in param)) return null;
              return (
                <span key={String((param as { name?: string }).name)} className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  {String((param as { label?: string }).label)}
                </span>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button className="shimmer-button gap-2" onClick={() => router.push("/projects")}>
              创建项目并使用 <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" asChild>
              <Link href="/templates">返回模板库</Link>
            </Button>
          </div>
        </div>
      </div>

      <details className="rounded-xl border border-border/60 bg-card/80">
        <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-medium">
          Prompt 模板预览
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </summary>
        <pre className="border-t px-5 py-4 text-sm leading-7 text-muted-foreground whitespace-pre-wrap">{template.promptTemplate}</pre>
      </details>
    </div>
  );
}
