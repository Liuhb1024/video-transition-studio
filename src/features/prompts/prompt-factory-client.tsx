"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { extractPromptVariables, renderPromptTemplate } from "@/lib/prompt/render";
import { categoryLabel } from "@/lib/i18n/labels";

type Template = { id: string; name: string; category: string; promptTemplate: string; description?: string | null };
type PromptRecord = { id: string; prompt: string; createdAt: string; template?: { name: string } | null };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export function PromptFactoryClient() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [prompt, setPrompt] = useState("");

  const templatesQuery = useQuery({ queryKey: ["templates"], queryFn: () => api<{ templates: Template[] }>("/api/templates") });
  const promptsQuery = useQuery({ queryKey: ["prompts"], queryFn: () => api<{ prompts: PromptRecord[] }>("/api/prompts") });
  const selectedTemplate = templatesQuery.data?.templates.find((template) => template.id === selectedTemplateId);
  const variableNames = useMemo(() => selectedTemplate ? extractPromptVariables(selectedTemplate.promptTemplate) : [], [selectedTemplate]);
  const filteredTemplates = (templatesQuery.data?.templates ?? []).filter((template) =>
    `${template.name} ${template.category}`.toLowerCase().includes(search.toLowerCase())
  );

  const savePrompt = useMutation({
    mutationFn: () => api("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: selectedTemplateId || undefined, prompt, variables, isFavorite: true })
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prompts"] })
  });
  const aiGenerate = useMutation({
    mutationFn: () => api<{ prompt: string }>("/api/prompts/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstFrameDesc: variables.first_frame_desc || "首帧画面主体清晰",
        lastFrameDesc: variables.last_frame_desc || "尾帧画面目标明确",
        transitionName: selectedTemplate?.name || "自然转场",
        transitionAction: variables.transition_action || selectedTemplate?.description || "从首帧自然过渡到尾帧",
        style: variables.style || "电影感、稳定、清晰"
      })
    }),
    onSuccess: (data) => setPrompt(data.prompt)
  });

  function render() {
    if (!selectedTemplate) return;
    setPrompt(renderPromptTemplate(selectedTemplate.promptTemplate, variables));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
      <Card>
        <CardHeader><CardTitle>模板</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索" />
          <div className="space-y-2">
            {filteredTemplates.map((template) => (
              <button key={template.id} onClick={() => { setSelectedTemplateId(template.id); setPrompt(template.promptTemplate); }} className="w-full rounded-md border p-3 text-left text-sm hover:border-primary">
                <span className="font-medium">{template.name}</span>
                <span className="block text-xs text-muted-foreground">{categoryLabel(template.category)}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>编辑器</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="min-h-[420px]" />
          <div className="flex gap-2">
            <Button onClick={render}>渲染变量</Button>
            <Button variant="outline" onClick={() => aiGenerate.mutate()} disabled={!selectedTemplate}>AI 生成</Button>
            <Button variant="outline" onClick={() => savePrompt.mutate()} disabled={!prompt}><Save className="h-4 w-4" /> 收藏</Button>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>参数</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {variableNames.length === 0 ? <p className="text-sm text-muted-foreground">请先选择一个模板。</p> : variableNames.map((name) => (
              <label key={name} className="block space-y-1 text-sm">
                <span>{name}</span>
                <Input value={variables[name] ?? ""} onChange={(event) => setVariables((current) => ({ ...current, [name]: event.target.value }))} />
              </label>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>已收藏的 Prompt</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {(promptsQuery.data?.prompts ?? []).map((record) => (
              <button key={record.id} onClick={() => setPrompt(record.prompt)} className="w-full rounded-md border p-3 text-left text-xs text-muted-foreground">
                <span className="block font-medium text-foreground">{record.template?.name ?? "自定义 Prompt"}</span>
                <span className="line-clamp-3">{record.prompt}</span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
