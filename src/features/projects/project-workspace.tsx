"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { Download, Eye, Plus, RefreshCw, Scissors, Send, Trash2 } from "lucide-react";
import { AssetUploader } from "@/features/assets/asset-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScoreBars } from "@/components/score-bars";
import { ImagePreviewProvider, useImagePreview } from "@/components/image-preview-provider";
import { categoryLabel } from "@/lib/i18n/labels";
import { getImageModelCapabilities, type ImageEditMode } from "@/lib/models/image-capabilities";

const tabs = ["Frames", "Transitions", "Generation", "Results", "Timeline"] as const;
const tabLabels: Record<(typeof tabs)[number], string> = {
  Frames: "首尾帧",
  Transitions: "转场模板",
  Generation: "生成任务",
  Results: "结果墙",
  Timeline: "时间线"
};
const taskStatusLabels: Record<string, string> = {
  QUEUED: "排队中",
  RUNNING: "生成中",
  COMPLETED: "已完成",
  FAILED: "失败",
  CANCELLED: "已取消"
};

type Asset = { id: string; originalName: string; imageUrl?: string | null; thumbnailUrl?: string | null };
type FramePair = { id: string; firstFrameId: string; lastFrameId: string; firstFrameDesc?: string | null; lastFrameDesc?: string | null; firstFrameThumbnailUrl?: string | null; lastFrameThumbnailUrl?: string | null };
type Template = { id: string; name: string; category: string; description?: string | null; promptTemplate: string; parameters: unknown };
type ModelConfig = { id: string; name: string; slug: string; type: string; defaultParams: Record<string, unknown> };
type Task = { id: string; status: string; progress: number; prompt: string; results: Result[] };
type Result = { id: string; score?: number | null; evaluation: unknown; videoUrl?: string | null; thumbnailUrl?: string | null; task?: { id: string; modelConfig?: { name: string } | null } };
type Timeline = { id: string; clips: Array<{ id: string; durationMs: number; startMs: number; sortOrder: number; videoUrl?: string | null; thumbnailUrl?: string | null }> };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  return (
    <ImagePreviewProvider>
      <ProjectWorkspaceInner projectId={projectId} />
    </ImagePreviewProvider>
  );
}

function ProjectWorkspaceInner({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Frames");
  const [selectedFramePairId, setSelectedFramePairId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [promptText, setPromptText] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [resultSort, setResultSort] = useState<"time" | "score">("time");
  const [minScore, setMinScore] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedModelSlug, setSelectedModelSlug] = useState("mock-provider");
  const [selectedImageModelSlug, setSelectedImageModelSlug] = useState("doubao-seedream-5-lite");
  const [imageEditMode, setImageEditMode] = useState<ImageEditMode>("enhance");
  const [editPrompt, setEditPrompt] = useState("提升画质，保持主体结构一致，增强电影感光影");
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const { openPreview } = useImagePreview();
  const imageCaps = getImageModelCapabilities(selectedImageModelSlug);

  const projectQuery = useQuery({ queryKey: ["project", projectId], queryFn: () => api<{ project: { id: string; name: string; assets: Asset[]; framePairs: FramePair[]; timelines: Timeline[] } }>(`/api/projects/${projectId}`) });
  const templatesQuery = useQuery({ queryKey: ["templates"], queryFn: () => api<{ templates: Template[] }>("/api/templates") });
  const tasksQuery = useQuery({ queryKey: ["generations", projectId], queryFn: () => api<{ tasks: Task[] }>(`/api/generations?projectId=${projectId}`), refetchInterval: 2000 });
  const resultsQuery = useQuery({ queryKey: ["results", projectId, resultSort], queryFn: () => api<{ results: Result[] }>(`/api/results?projectId=${projectId}&sort=${resultSort}`), refetchInterval: 3000 });
  const timelineQuery = useQuery({ queryKey: ["timeline", projectId], queryFn: () => api<{ timeline: Timeline }>(`/api/timelines?projectId=${projectId}`) });
  const modelsQuery = useQuery({ queryKey: ["models"], queryFn: () => api<{ models: ModelConfig[] }>("/api/models") });

  const project = projectQuery.data?.project;
  const framePairs = project?.framePairs ?? [];
  const assets = project?.assets ?? [];
  const templates = useMemo(() => templatesQuery.data?.templates ?? [], [templatesQuery.data?.templates]);
  const videoModels = (modelsQuery.data?.models ?? []).filter((model) => model.type === "VIDEO" || model.type === "MOCK");
  const imageModels = (modelsQuery.data?.models ?? []).filter((model) => model.type === "IMAGE");
  const timeline = timelineQuery.data?.timeline ?? project?.timelines?.[0];
  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);
  const selectedPair = framePairs.find((pair) => pair.id === selectedFramePairId);

  const invalidateProject = () => {
    queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    queryClient.invalidateQueries({ queryKey: ["timeline", projectId] });
    queryClient.invalidateQueries({ queryKey: ["generations", projectId] });
    queryClient.invalidateQueries({ queryKey: ["results", projectId] });
  };

  const createFramePair = useMutation({
    mutationFn: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      return api(`/api/projects/${projectId}/frame-pairs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstFrameId: form.get("firstFrameId"),
          lastFrameId: form.get("lastFrameId"),
          firstFrameDesc: form.get("firstFrameDesc"),
          lastFrameDesc: form.get("lastFrameDesc"),
          sortOrder: framePairs.length
        })
      });
    },
    onSuccess: invalidateProject
  });

  const renderPrompt = useMutation({
    mutationFn: () => api<{ prompt: string }>("/api/prompts/render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId: selectedTemplateId,
        framePairId: selectedFramePairId,
        projectId,
        variables: { duration: 5, motion_intensity: "medium", camera_style: "cinematic smooth motion" }
      })
    }),
    onSuccess: (data) => setPromptText(data.prompt)
  });
  const aiPrompt = useMutation({
    mutationFn: () => api<{ prompt: string }>("/api/prompts/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstFrameDesc: selectedPair?.firstFrameDesc || "首帧画面",
        lastFrameDesc: selectedPair?.lastFrameDesc || "尾帧画面",
        transitionName: selectedTemplate?.name || "自然转场",
        transitionAction: selectedTemplate?.description || "从首帧自然过渡到尾帧",
        style: "电影感、稳定、清晰"
      })
    }),
    onSuccess: (data) => setPromptText(data.prompt)
  });

  const generate = useMutation({
    mutationFn: () => api("/api/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, framePairId: selectedFramePairId, templateId: selectedTemplateId, promptText, modelId: selectedModelSlug, params: { duration: 4, resolution: "720p" } })
    }),
    onSuccess: invalidateProject
  });

  const addToTimeline = useMutation({
    mutationFn: (resultId: string) => api("/api/timelines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timelineId: timeline?.id, resultId, durationMs: 4000, sortOrder: timeline?.clips?.length ?? 0 })
    }),
    onSuccess: invalidateProject
  });

  const exportTimeline = useMutation({
    mutationFn: () => api("/api/exports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, timelineId: timeline?.id })
    })
  });
  const editImage = useMutation({
    mutationFn: () => api("/api/images/edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetIds: selectedAssetIds, projectId, prompt: editPrompt, modelSlug: selectedImageModelSlug, mode: imageEditMode })
    }),
    onSuccess: invalidateProject
  });
  const describeFrame = useMutation({
    mutationFn: (image: string) => api<{ description: string }>("/api/frames/describe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image })
    })
  });
  const updateClip = useMutation({
    mutationFn: ({ id, form }: { id: string; form: FormData }) => api(`/api/timelines/clips/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startMs: Number(form.get("startMs")),
        durationMs: Number(form.get("durationMs")),
        sortOrder: Number(form.get("sortOrder"))
      })
    }),
    onSuccess: invalidateProject
  });

  const groupedTemplates = useMemo(() => {
    return templates.reduce<Record<string, Template[]>>((acc, template) => {
      acc[template.category] ??= [];
      acc[template.category].push(template);
      return acc;
    }, {});
  }, [templates]);
  const filteredResults = (resultsQuery.data?.results ?? []).filter((result) => {
    const statusOk = statusFilter === "all" || result.task?.id;
    const scoreOk = Number(result.score ?? 0) >= minScore;
    return statusOk && scoreOk;
  });

  if (!project) return <p className="text-sm text-muted-foreground">项目加载中...</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">项目</p>
        <h2 className="text-2xl font-semibold">{project.name}</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <Button key={item} variant={tab === item ? "default" : "outline"} onClick={() => setTab(item)}>{tabLabels[item]}</Button>
        ))}
      </div>

      {tab === "Frames" && (
        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <Card>
            <CardHeader><CardTitle>上传素材</CardTitle></CardHeader>
            <CardContent><AssetUploader projectId={projectId} onUploaded={invalidateProject} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>创建首尾帧配对</CardTitle></CardHeader>
            <CardContent>
              <div className="mb-4 rounded-md border bg-muted p-3">
                <p className="mb-2 text-sm font-medium">图片编辑 / 多图融合</p>
                <div className="grid gap-2 md:grid-cols-[180px_180px_1fr_auto]">
                  <select
                    value={selectedImageModelSlug}
                    onChange={(event) => {
                      const next = event.target.value;
                      setSelectedImageModelSlug(next);
                      if (!getImageModelCapabilities(next).modes.includes(imageEditMode)) setImageEditMode("enhance");
                    }}
                    className="h-10 rounded-md border bg-background px-3 text-sm"
                  >
                    {imageModels.map((model) => <option key={model.slug} value={model.slug}>{model.name}</option>)}
                  </select>
                  <select value={imageEditMode} onChange={(event) => setImageEditMode(event.target.value as ImageEditMode)} className="h-10 rounded-md border bg-background px-3 text-sm">
                    {imageCaps.modes.includes("enhance") && <option value="enhance">图片编辑</option>}
                    {imageCaps.modes.includes("style-transfer") && <option value="style-transfer">风格迁移</option>}
                    {imageCaps.modes.includes("fusion") && <option value="fusion">多图融合</option>}
                  </select>
                  <Input value={editPrompt} onChange={(event) => setEditPrompt(event.target.value)} />
                  <Button
                    onClick={() => editImage.mutate()}
                    disabled={
                      selectedAssetIds.length === 0 ||
                      editImage.isPending ||
                      (imageEditMode === "fusion" ? selectedAssetIds.length < 2 : false)
                    }
                  >
                    编辑所选图片
                  </Button>
                </div>
              </div>
              <div className="mb-4 grid gap-2 md:grid-cols-3">
                {assets.map((asset) => (
                  <div key={asset.id} className={`group relative rounded-md border p-2 text-left text-xs ${selectedAssetIds.includes(asset.id) ? "border-primary" : ""}`}>
                    <button
                      type="button"
                      onDoubleClick={() => {
                        const src = asset.imageUrl ?? asset.thumbnailUrl;
                        if (src) openPreview({ src, title: asset.originalName });
                      }}
                      onClick={() => setSelectedAssetIds((ids) => (ids.includes(asset.id) ? ids.filter((id) => id !== asset.id) : [...ids, asset.id]))}
                      className="block w-full text-left"
                    >
                      <div className="aspect-video rounded bg-muted bg-cover bg-center" style={{ backgroundImage: asset.thumbnailUrl ? `url(${asset.thumbnailUrl})` : undefined }} />
                      <span className="mt-1 block truncate">{asset.originalName}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const src = asset.imageUrl ?? asset.thumbnailUrl;
                        if (src) openPreview({ src, title: asset.originalName });
                      }}
                      className="absolute right-3 top-3 rounded bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label="预览图片"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={(event) => createFramePair.mutate(event)} className="space-y-3">
                <select name="firstFrameId" required className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                  <option value="">首帧</option>
                  {assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.originalName}</option>)}
                </select>
                <select name="lastFrameId" required className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                  <option value="">尾帧</option>
                  {assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.originalName}</option>)}
                </select>
                <Textarea name="firstFrameDesc" placeholder="首帧描述" />
                <Textarea name="lastFrameDesc" placeholder="尾帧描述" />
                <Button>创建配对</Button>
              </form>
              <div className="mt-6 grid gap-3">
                {framePairs.map((pair) => (
                  <button key={pair.id} onClick={() => setSelectedFramePairId(pair.id)} className="grid grid-cols-2 gap-3 rounded-md border bg-background p-3 text-left">
                    <div className="aspect-video rounded bg-muted bg-cover bg-center" style={{ backgroundImage: pair.firstFrameThumbnailUrl ? `url(${pair.firstFrameThumbnailUrl})` : undefined }} />
                    <div className="aspect-video rounded bg-muted bg-cover bg-center" style={{ backgroundImage: pair.lastFrameThumbnailUrl ? `url(${pair.lastFrameThumbnailUrl})` : undefined }} />
                  <p className="col-span-2 text-sm text-muted-foreground">{pair.firstFrameDesc || "首帧"} → {pair.lastFrameDesc || "尾帧"}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="col-span-2"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (pair.firstFrameThumbnailUrl) describeFrame.mutate(pair.firstFrameThumbnailUrl);
                    }}
                  >
                    自动描述首帧
                  </Button>
                </button>
              ))}
              {describeFrame.data && <pre className="mt-3 whitespace-pre-wrap rounded bg-muted p-3 text-xs">{describeFrame.data.description}</pre>}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "Transitions" && (
        <div className="space-y-4">
          {Object.entries(groupedTemplates).map(([category, items]) => (
            <section key={category} className="space-y-3">
              <h3 className="font-semibold">{categoryLabel(category)}</h3>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {items.map((template) => (
                  <Card key={template.id} className={selectedTemplateId === template.id ? "border-primary" : ""}>
                    <CardHeader><CardTitle>{template.name}</CardTitle></CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <p>{template.description}</p>
                      <Button onClick={() => setSelectedTemplateId(template.id)}>应用</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === "Generation" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <Card>
            <CardHeader><CardTitle>新建生成</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <select value={selectedFramePairId} onChange={(event) => setSelectedFramePairId(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                <option value="">选择首尾帧配对</option>
                {framePairs.map((pair) => <option key={pair.id} value={pair.id}>{pair.firstFrameDesc || pair.id}</option>)}
              </select>
              <select value={selectedTemplateId} onChange={(event) => setSelectedTemplateId(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                <option value="">选择转场模板</option>
                {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
              </select>
              <select value={selectedModelSlug} onChange={(event) => setSelectedModelSlug(event.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                {videoModels.map((model) => <option key={model.slug} value={model.slug}>{model.name}</option>)}
              </select>
              <Button variant="outline" onClick={() => renderPrompt.mutate()} disabled={!selectedFramePairId || !selectedTemplateId}>渲染 Prompt</Button>
              <Button variant="outline" onClick={() => aiPrompt.mutate()} disabled={!selectedFramePairId || !selectedTemplateId}>AI 生成 Prompt</Button>
              <Textarea value={promptText} onChange={(event) => setPromptText(event.target.value)} className="min-h-48" placeholder="渲染后的 Prompt" />
              <Button onClick={() => generate.mutate()} disabled={!promptText || generate.isPending}><Send className="h-4 w-4" /> 开始生成</Button>
              {selectedTemplate && <p className="text-sm text-muted-foreground">{selectedTemplate.promptTemplate}</p>}
              {selectedPair && <p className="text-sm text-muted-foreground">配对：{selectedPair.firstFrameDesc} → {selectedPair.lastFrameDesc}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>任务</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {(tasksQuery.data?.tasks ?? []).map((task) => (
                <div key={task.id} className="rounded-md border p-3">
                  <div className="flex justify-between text-sm"><span>{taskStatusLabels[task.status] ?? task.status}</span><span>{task.progress}%</span></div>
                  <div className="mt-2 h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${task.progress}%` }} /></div>
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{task.prompt}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "Results" && (
        <div className="space-y-4">
          {compareIds.length > 0 && (
            <div className="grid gap-3 rounded-lg border bg-card p-3 md:grid-cols-4">
              {(resultsQuery.data?.results ?? []).filter((result) => compareIds.includes(result.id)).map((result) => (
                <video key={result.id} src={result.videoUrl ?? undefined} controls className="aspect-[9/16] w-full rounded bg-black" />
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <select value={resultSort} onChange={(event) => setResultSort(event.target.value as "time" | "score")} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="time">按时间排序</option>
              <option value="score">按评分排序</option>
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="all">全部状态</option>
              <option value="completed">已完成</option>
            </select>
            <Input type="number" min={0} max={10} value={minScore} onChange={(event) => setMinScore(Number(event.target.value))} className="w-36" placeholder="最低评分" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredResults.map((result) => (
              <Card key={result.id}>
                <CardContent className="space-y-3 p-4">
                  <video src={result.videoUrl ?? undefined} poster={result.thumbnailUrl ?? undefined} controls muted className="aspect-[9/16] w-full rounded bg-black" />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">评分 {result.score?.toFixed(1) ?? "-"}</span>
                    <span className="text-xs text-muted-foreground">{result.task?.modelConfig?.name ?? "模拟生成器"}</span>
                  </div>
                  <ScoreBars evaluation={result.evaluation} />
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => result.videoUrl && window.open(result.videoUrl)}><Download className="h-4 w-4" /> 下载</Button>
                    <Button size="sm" onClick={() => addToTimeline.mutate(result.id)}><Plus className="h-4 w-4" /> 加入时间线</Button>
                    <Button size="sm" variant="outline" onClick={() => result.task?.id && fetch(`/api/generations/${result.task.id}/retry`, { method: "POST" }).then(invalidateProject)}><RefreshCw className="h-4 w-4" /> 重 roll</Button>
                    <Button size="sm" variant={compareIds.includes(result.id) ? "default" : "outline"} onClick={() => setCompareIds((ids) => ids.includes(result.id) ? ids.filter((id) => id !== result.id) : ids.length < 4 ? [...ids, result.id] : ids)}>对比</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "Timeline" && (
        <Card>
          <CardHeader><CardTitle>简单时间线</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 overflow-x-auto rounded-md border bg-muted p-3">
              {(timeline?.clips ?? []).map((clip, index) => (
                <div key={clip.id} className="min-w-56 rounded bg-card p-3">
                  <video src={clip.videoUrl ?? undefined} controls className="aspect-video w-full rounded bg-black" />
                  <form
                    className="mt-2 grid grid-cols-3 gap-2 text-xs"
                    onSubmit={(event) => {
                      event.preventDefault();
                      updateClip.mutate({ id: clip.id, form: new FormData(event.currentTarget) });
                    }}
                  >
                    <Input name="startMs" defaultValue={clip.startMs} aria-label="起始毫秒" />
                    <Input name="durationMs" defaultValue={clip.durationMs} aria-label="时长毫秒" />
                    <Input name="sortOrder" defaultValue={clip.sortOrder ?? index} aria-label="排序" />
                    <Button size="sm" className="col-span-3" variant="outline"><Scissors className="h-4 w-4" /> 裁剪 / 排序</Button>
                  </form>
                </div>
              ))}
            </div>
            <Button onClick={() => exportTimeline.mutate()} disabled={!timeline?.id}>导出 MP4</Button>
            {exportTimeline.data ? <pre className="rounded bg-muted p-3 text-xs">{JSON.stringify(exportTimeline.data, null, 2)}</pre> : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
