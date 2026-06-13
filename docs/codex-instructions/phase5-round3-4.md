# Phase 5 Round 3 & 4 — Codex 开发指令

> **前置条件：** Round 1+2 已完成且验证通过。
> **Round 3：** Prompt 灵感库 UI 面板
> **Round 4：** VLM 视频分析 → Prompt 自动生成

---

## Round 3: Prompt 灵感库 UI 面板

### 任务 3.1: 创建 Prompt 灵感库 Sheet 组件

创建 `src/features/canvas/prompt-library/prompt-library-sheet.tsx`：

**设计要求：**

```
┌──────────────────────────────────────────┐
│  Prompt 灵感库                    [×]     │
│  ┌────────────────────────────────────┐  │
│  │ 🔍 搜索转场效果...                  │  │
│  └────────────────────────────────────┘  │
│  ┌────────┬─────────────────────────────┐│
│  │ 分类   │  Prompt 卡片列表              ││
│  │        │                              ││
│  │ 🔌故障 │ ┌──────────────────────────┐ ││
│  │   (26) │ │ RGB 通道分离转场   [应用] │ ││
│  │        │ │ 故障  RGB分离  难度:中   │ ││
│  │ 🌊溶解 │ │ 适合潮流科技感内容转场.. │ ││
│  │   (26) │ └──────────────────────────┘ ││
│  │        │                              ││
│  │ ✨粒子 │ ┌──────────────────────────┐ ││
│  │   (28) │ │ 画面碎片化重组     [应用] │ ││
│  │        │ │ ...                      │ ││
│  │ 🎥运镜 │ └──────────────────────────┘ ││
│  │   (26) │                              ││
│  │ 💡漏光 │                              ││
│  │   (25) │                              ││
│  │ 🏃涂抹 │                              ││
│  │   (30) │                              ││
│  │ 🦋形变 │                              ││
│  │   (30) │                              ││
│  │ 🎬电影 │                              ││
│  │   (30) │                              ││
│  └────────┴─────────────────────────────┘│
└──────────────────────────────────────────┘
```

**使用 shadcn/ui 的 Sheet 组件**：

1. 如果项目中还没有 Sheet 组件，通过 shadcn CLI 添加：
```bash
npx shadcn-ui@latest add sheet
```
或手动创建 `src/components/ui/sheet.tsx`（使用 Radix UI 的 Dialog 原语）。

2. 创建面板组件：

```tsx
"use client";

import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Lightbulb, Sparkles } from "lucide-react";
import { showToast } from "@/lib/toast";
import { useQuery } from "@tanstack/react-query";

interface PromptAsset {
  id: string;
  category: string;
  tags: string[];
  title: string;
  promptZh: string;
  description: string;
  difficulty: string;
  usageCount: number;
}

interface PromptLibrarySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (prompt: PromptAsset) => void;
}

const categoryMeta = {
  glitch: { label: "数码故障", icon: "🔌", color: "text-red-400" },
  dissolve: { label: "柔光溶解", icon: "🌊", color: "text-blue-400" },
  particle: { label: "粒子重组", icon: "✨", color: "text-yellow-400" },
  "3d-orbit": { label: "3D 运镜", icon: "🎥", color: "text-purple-400" },
  "light-leak": { label: "漏光光效", icon: "💡", color: "text-orange-400" },
  smear: { label: "动态涂抹", icon: "🏃", color: "text-green-400" },
  morph: { label: "平滑形变", icon: "🦋", color: "text-pink-400" },
  cinematic: { label: "电影叙事", icon: "🎬", color: "text-amber-400" },
};

export function PromptLibrarySheet({ open, onOpenChange, onApply }: PromptLibrarySheetProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["prompt-assets", activeCategory, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeCategory) params.set("category", activeCategory);
      if (search) params.set("search", search);
      const res = await fetch(`/api/prompt-assets?${params}`);
      if (!res.ok) throw new Error("Failed to fetch prompts");
      return res.json() as Promise<{
        prompts: PromptAsset[];
        grouped: Record<string, PromptAsset[]>;
        total: number;
      }>;
    },
  });

  const prompts = data?.prompts ?? [];

  const handleApply = async (prompt: PromptAsset) => {
    // 记录使用次数
    try {
      await fetch(`/api/prompt-assets/${prompt.id}/apply`, { method: "POST" });
    } catch {}
    onApply(prompt);
    showToast.success(`已应用「${prompt.title}」`);
  };

  const difficultyBadge = (d: string) => {
    const map = { easy: "简单", medium: "中等", hard: "高级" };
    const colors = {
      easy: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      hard: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };
    return (
      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${colors[d as keyof typeof colors] || ""}`}>
        {map[d as keyof typeof map] || d}
      </span>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[520px] p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Prompt 灵感库
          </SheetTitle>
        </SheetHeader>

        {/* 搜索栏 */}
        <div className="px-5 py-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索转场效果..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* 分类导航 */}
          <div className="w-[120px] border-r p-2 space-y-1 overflow-y-auto shrink-0">
            <button
              onClick={() => setActiveCategory(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !activeCategory ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 inline mr-1.5" />
              全部 ({data?.total ?? 0})
            </button>
            {Object.entries(categoryMeta).map(([key, meta]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeCategory === key ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                }`}
              >
                <span className="mr-1.5">{meta.icon}</span>
                {meta.label}
              </button>
            ))}
          </div>

          {/* Prompt 卡片列表 */}
          <ScrollArea className="flex-1 p-4">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="skeleton-block h-[100px] rounded-xl" />
                ))}
              </div>
            ) : prompts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Search className="h-8 w-8 mb-2" />
                <p className="text-sm">没有找到匹配的 Prompt</p>
              </div>
            ) : (
              <div className="space-y-3">
                {prompts.map((prompt) => (
                  <div
                    key={prompt.id}
                    className="rounded-xl border bg-card p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm truncate">{prompt.title}</h4>
                          {difficultyBadge(prompt.difficulty)}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                          {prompt.description}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {prompt.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-[10px] py-0 h-5">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0 text-xs h-8"
                        onClick={() => handleApply(prompt)}
                      >
                        应用
                      </Button>
                    </div>
                    {/* Prompt 预览 */}
                    <details className="mt-2">
                      <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                        预览 Prompt
                      </summary>
                      <pre className="mt-2 text-xs whitespace-pre-wrap bg-muted/50 rounded-lg p-3 max-h-[200px] overflow-y-auto leading-relaxed">
                        {prompt.promptZh}
                      </pre>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

3. 创建 `src/features/canvas/prompt-library/index.ts`：
```ts
export { PromptLibrarySheet } from "./prompt-library-sheet";
```

### 任务 3.2: 画板顶栏集成 Prompt 灵感库按钮

修改 `src/features/canvas/topbar.tsx`：

1. 添加状态和按钮：
```tsx
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { PromptLibrarySheet } from "./prompt-library";

// 在组件内：
const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);

// 在顶栏按钮区域添加：
<Button 
  variant="outline" 
  size="sm"
  onClick={() => setPromptLibraryOpen(true)}
  className="gap-2"
>
  <Lightbulb className="h-4 w-4" />
  Prompt 灵感库
</Button>

// 在 JSX 末尾（ExportDialog 之后）添加：
<PromptLibrarySheet
  open={promptLibraryOpen}
  onOpenChange={setPromptLibraryOpen}
  onApply={(prompt) => {
    // TODO: 填入当前画布选中生成节点的 prompt 字段
    // 具体实现取决于画布的 store 结构
    console.log("Applied prompt:", prompt.title);
  }}
/>
```

### 任务 3.3: 画板 Store 中添加 prompt 应用逻辑

找到画板的 Zustand store（可能在 `src/features/canvas/store.ts` 或类似位置），添加 action：

```typescript
applyPromptToNode: (nodeId: string, promptText: string) => void;
```

实现：
```typescript
applyPromptToNode: (nodeId, promptText) => {
  set({
    nodes: get().nodes.map((node) =>
      node.id === nodeId
        ? { ...node, data: { ...node.data, prompt: promptText } }
        : node
    ),
  });
},
```

然后在 `topbar.tsx` 的 `onApply` 回调中：
- 获取当前选中的节点 ID
- 如果选中的是 generation 节点，调用 `applyPromptToNode(selectedNodeId, prompt.promptZh)`
- 如果没有选中 generation 节点，toast 提示"请先选中一个生成节点"

### 任务 3.4: 确保 shadcn/ui 组件就绪

检查并确保以下 shadcn/ui 组件存在且可用：
- Sheet（`src/components/ui/sheet.tsx`）
- ScrollArea（`src/components/ui/scroll-area.tsx`）
- Badge（`src/components/ui/badge.tsx`）

如果不存在，通过以下方式添加：
```bash
npx shadcn@latest add sheet scroll-area badge
```

---

## Round 4: VLM 视频分析 → Prompt 自动生成

### 任务 4.1: 创建 VLM 分析 API

创建 `src/app/api/prompts/analyze-video/route.ts`：

```typescript
import { NextRequest } from "next/server";
import { dmxChatCompletion } from "@/lib/api/dmx";

const SYSTEM_PROMPT = `你是一个专业的AI视频转场分析助手。分析给定视频中的转场效果，然后输出一个JSON对象。

你必须包含以下字段：
1. transitionType: 转场类型（从以下选项中选择最匹配的：glitch数码故障 / dissolve柔光溶解 / particle粒子重组 / 3d-orbit3D环绕运镜 / light-leak漏光绽放 / smear动态涂抹 / morph平滑形变 / cinematic电影感叙事）
2. cameraMovement: 运镜方式（推近 / 拉远 / 跟随 / 环绕 / 固定 / 一镜到底 / 摇镜 / 俯拍 / 希区柯克变焦）
3. lightingChange: 光照变化描述（色温、明暗、色调的过渡方式）
4. paceDescription: 节奏描述（快 / 慢 / 由慢到快 / 由快到慢 / 变速）
5. keyElements: 关键视觉元素数组，如 ["粒子飞散","颜色渐变","空间旋转","RGB分离"]
6. generatedPrompt: 根据Seedance 2.0提示词规范，生成一个可直接用于首尾帧转场的提示词。要求：
   - 使用@图片1和@图片2语法标注首尾帧
   - 分时段描述（0-1s / 1-3s / 3-4s）
   - 明确转场机制和摄像机运动
   - 加入光影变化描述
   - 末尾加入约束词：面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字

请严格输出JSON格式，不要输出任何其他内容。`;

export async function POST(request: NextRequest) {
  try {
    const { videoUrl } = await request.json();

    if (!videoUrl) {
      return Response.json({ error: "videoUrl is required" }, { status: 400 });
    }

    const response = await dmxChatCompletion({
      model: "doubao-seed-2-0-pro-260215",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "video_url",
              video_url: { url: videoUrl },
            },
            {
              type: "text",
              text: "请分析这个视频中的转场效果，输出结构化的JSON分析结果。",
            },
          ],
        },
      ],
      temperature: 0.3,
      max_tokens: 4096,
    });

    // 解析 VLM 返回的 JSON
    const content = response.choices[0]?.message?.content || "";
    
    // 尝试提取 JSON（VLM 可能在 JSON 前后有额外文本）
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ error: "Failed to parse VLM response", raw: content }, { status: 500 });
    }

    const analysis = JSON.parse(jsonMatch[0]);

    return Response.json({
      analysis: {
        transitionType: analysis.transitionType || "",
        cameraMovement: analysis.cameraMovement || "",
        lightingChange: analysis.lightingChange || "",
        paceDescription: analysis.paceDescription || "",
        keyElements: analysis.keyElements || [],
        generatedPrompt: analysis.generatedPrompt || "",
      },
    });
  } catch (error) {
    console.error("Video analysis failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
```

### 任务 4.2: 确认 DMXAPI 调用工具函数

检查 `src/lib/api/dmx.ts`（或类似路径）中是否存在 `dmxChatCompletion` 函数。

如果不存在，创建它：

```typescript
export async function dmxChatCompletion(params: {
  model: string;
  messages: any[];
  temperature?: number;
  max_tokens?: number;
}) {
  const apiKey = process.env.DMXAPI_KEY;
  if (!apiKey) throw new Error("DMXAPI_KEY not configured");

  const response = await fetch("https://www.dmxapi.cn/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      temperature: params.temperature ?? 0.7,
      max_tokens: params.max_tokens ?? 4096,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`DMXAPI error: ${response.status} ${text}`);
  }

  return response.json();
}
```

### 任务 4.3: 前端视频分析 UI

在 Prompt 灵感库面板中增加「视频分析」标签页。

修改 `src/features/canvas/prompt-library/prompt-library-sheet.tsx`：

1. 在 Sheet 顶部添加 Tab 切换：「Prompt 库」|「视频分析」

2. 「视频分析」标签页内容：
```tsx
// 视频上传区域
<div className="border-2 border-dashed rounded-xl p-8 text-center">
  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
  <p className="text-sm text-muted-foreground mb-2">
    上传一段转场参考视频
  </p>
  <p className="text-xs text-muted-foreground mb-4">
    支持 MP4/MOV/AVI，最大 200MB
  </p>
  <Input type="file" accept="video/*" onChange={handleVideoUpload} />
</div>

// 分析结果展示
{analysis && (
  <div className="mt-4 space-y-3">
    <div className="grid grid-cols-2 gap-2 text-sm">
      <div>
        <span className="text-muted-foreground">转场类型：</span>
        {analysis.transitionType}
      </div>
      <div>
        <span className="text-muted-foreground">运镜方式：</span>
        {analysis.cameraMovement}
      </div>
      <div className="col-span-2">
        <span className="text-muted-foreground">节奏：</span>
        {analysis.paceDescription}
      </div>
    </div>
    
    {/* 生成的 Prompt */}
    <div className="rounded-xl bg-muted/50 p-4">
      <pre className="text-xs whitespace-pre-wrap">{analysis.generatedPrompt}</pre>
    </div>
    
    <Button onClick={() => onApply({ ...analysis, promptZh: analysis.generatedPrompt })}>
      <Sparkles className="h-4 w-4 mr-2" />
      应用此 Prompt
    </Button>
  </div>
)}
```

### 任务 4.4: 视频上传支持

确认 `src/app/api/assets/upload/route.ts` 支持视频上传：

- 接受 `video/mp4`, `video/quicktime`, `video/x-msvideo`, `video/webm`
- 上传后返回可访问的视频 URL
- 该 URL 需要能直接用于 DMXAPI 的 `video_url` 输入

---

## 验证清单（Round 3+4 完成后）

- [ ] 画板顶栏出现「Prompt 灵感库」按钮
- [ ] 点击按钮打开右侧 Sheet 面板
- [ ] 分类导航切换正常，显示各分类 prompt 数量
- [ ] 搜索框实时筛选 prompt
- [ ] Prompt 卡片显示标题、难度、标签、描述
- [ ] 展开「预览 Prompt」可查看完整文本
- [ ] 点击「应用」按钮 toast 提示成功
- [ ] 选中生成节点后点击应用，prompt 正确填入
- [ ] `curl -X POST http://localhost:3000/api/prompts/analyze-video -H "Content-Type: application/json" -d '{"videoUrl":"https://..."}'` 返回结构化分析结果
- [ ] 视频分析 Tab 上传视频后显示分析结果
- [ ] 分析结果中的 generatedPrompt 可直接应用
- [ ] `npm run build` 通过
