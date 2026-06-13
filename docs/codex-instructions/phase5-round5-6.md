# Phase 5 Round 5 & 6 — Codex 开发指令

> **前置条件：** Round 1-4 已完成且验证通过。
> **Round 5：** 画板专业化增强（节点预览、连线动画、时间线优化）
> **Round 6：** 全站 UI 专业化（骨架屏、空状态、交互增强）

---

## Round 5: 画板专业化增强

### 任务 5.1: 节点内容增强

逐个优化 4 种节点类型的内部展示。

#### 素材节点 (asset-node.tsx)

```tsx
// 显示缩略图预览
{data.thumbnailUrl && (
  <div className="relative rounded-lg overflow-hidden bg-muted/50">
    <Image
      src={data.thumbnailUrl}
      alt={data.label || "素材"}
      width={160}
      height={90}
      className="w-full h-auto object-cover"
      unoptimized
    />
    {/* 角色标签：首帧/尾帧 */}
    <span className={`absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded ${
      data.role === "first_frame" 
        ? "bg-emerald-500/80 text-white" 
        : "bg-pink-500/80 text-white"
    }`}>
      {data.role === "first_frame" ? "首帧" : "尾帧"}
    </span>
  </div>
)}
// 文件名 + 分辨率信息
<div className="flex items-center justify-between mt-2">
  <span className="text-xs text-muted-foreground truncate">{data.fileName}</span>
  {data.width && data.height && (
    <span className="text-[10px] text-muted-foreground shrink-0">
      {data.width}×{data.height}
    </span>
  )}
</div>
```

#### 模板节点 (template-node.tsx)

```tsx
// 分类标签
<Badge variant="outline" className="text-[10px] py-0 mb-2">
  {data.category}
</Badge>
// Prompt 预览（前 80 字 + 省略号）
<p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
  {data.promptTemplate?.slice(0, 80)}{(data.promptTemplate?.length ?? 0) > 80 ? "…" : ""}
</p>
```

#### 生成节点 (generation-node.tsx)

```tsx
// 进度条（当有进度时）
{data.progress !== undefined && data.progress > 0 && (
  <div className="mt-2 space-y-1">
    <div className="flex justify-between text-[10px] text-muted-foreground">
      <span>生成中...</span>
      <span>{Math.round(data.progress)}%</span>
    </div>
    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
      <div 
        className="h-full bg-sky-500 rounded-full transition-all duration-500"
        style={{ width: `${data.progress}%` }}
      />
    </div>
  </div>
)}

// 状态图标
{data.status === "running" && (
  <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
)}
{data.status === "completed" && (
  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
)}
{data.status === "failed" && (
  <XCircle className="h-4 w-4 text-red-500" />
)}
```

#### 结果节点 (result-node.tsx)

```tsx
// 视频播放器（hover 自动播放）
{data.videoUrl && (
  <div className="relative rounded-lg overflow-hidden bg-black group">
    <video
      src={data.videoUrl}
      className="w-full aspect-video object-cover"
      muted
      loop
      playsInline
      onMouseEnter={(e) => e.currentTarget.play()}
      onMouseLeave={(e) => {
        e.currentTarget.pause();
        e.currentTarget.currentTime = 0;
      }}
    />
    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
      <Play className="h-8 w-8 text-white drop-shadow-lg" />
    </div>
  </div>
)}

// 评分显示
{data.score !== undefined && (
  <div className="flex items-center gap-1 mt-2">
    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
    <span className="text-xs font-medium">{data.score.toFixed(1)}</span>
  </div>
)}
```

### 任务 5.2: 连线渐变色 + 流动动画

在 `src/features/canvas/canvas-workspace.tsx` 中配置 edge 样式：

1. 添加自定义 edge 类型或使用默认 edge 的 `style` 属性：

```tsx
const defaultEdgeOptions = {
  style: {
    strokeWidth: 2,
    stroke: "url(#edge-gradient)",
  },
  animated: true,
};
```

2. 在 ReactFlow 的 SVG 容器中添加渐变定义（通过 `<Background />` 同级添加）：

在 `canvas-workspace.tsx` 中通过一个自定义组件注入 SVG defs：

```tsx
function EdgeGradientDefs() {
  return (
    <svg style={{ position: "absolute", width: 0, height: 0 }}>
      <defs>
        <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a78bfa" />   {/* violet for template */}
          <stop offset="100%" stopColor="#38bdf8" /> {/* sky for generation */}
        </linearGradient>
        <linearGradient id="edge-gradient-2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />   {/* sky for generation */}
          <stop offset="100%" stopColor="#f59e0b" /> {/* amber for result */}
        </linearGradient>
        <linearGradient id="edge-gradient-3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34d399" />   {/* emerald for asset */}
          <stop offset="100%" stopColor="#38bdf8" /> {/* sky for generation */}
        </linearGradient>
      </defs>
    </svg>
  );
}
```

放在 `<ReactFlow>` 内部。

### 任务 5.3: 时间线片段缩略图

找到时间线组件（可能在 `src/features/timeline/` 或 `src/features/canvas/` 内）。

为每个时间线片段添加缩略图预览：

```tsx
{clip.thumbnailUrl && (
  <div className="w-16 h-9 shrink-0 rounded overflow-hidden bg-muted/50">
    <Image
      src={clip.thumbnailUrl}
      alt={clip.name}
      width={64}
      height={36}
      className="w-full h-full object-cover"
      unoptimized
    />
  </div>
)}
```

添加拖拽排序动画：

```tsx
// 使用 CSS transition 或 framer-motion
<div 
  className="transition-all duration-300 ease-out"
  style={{
    transform: isDragging ? "scale(1.02)" : "scale(1)",
    opacity: isDragging ? 0.9 : 1,
  }}
>
```

### 任务 5.4: 空时间线引导

当时间线没有片段时显示引导状态：

```tsx
{clips.length === 0 && (
  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
    <Film className="h-10 w-10 mb-3 opacity-30" />
    <p className="text-sm font-medium mb-1">时间线为空</p>
    <p className="text-xs mb-4">将生成结果拖入时间线，或从结果墙添加</p>
    <Button variant="outline" size="sm" onClick={onOpenResultWall}>
      <LayoutGrid className="h-4 w-4 mr-2" />
      浏览结果墙
    </Button>
  </div>
)}
```

### 任务 5.5: 导出进度优化

检查现有的导出流程（`src/app/api/exports/` 和 `topbar.tsx` 中的导出按钮）。

如果导出进度只是简单的文本提示，增强为带进度百分比和状态图标：

```tsx
// 在 topbar.tsx 的导出逻辑中
{exportProgress !== null && (
  <div className="flex items-center gap-3 px-3 py-2 bg-muted/50 rounded-lg">
    {exportProgress < 100 ? (
      <Loader2 className="h-4 w-4 animate-spin text-primary" />
    ) : (
      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    )}
    <div className="flex-1 min-w-[120px]">
      <div className="flex justify-between text-xs mb-1">
        <span>{exportProgress < 100 ? "导出中..." : "导出完成"}</span>
        <span>{Math.round(exportProgress)}%</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${exportProgress}%` }}
        />
      </div>
    </div>
  </div>
)}
```

---

## Round 6: 全站 UI 专业化

### 任务 6.1: 全局骨架屏组件

创建 `src/components/ui/skeleton-card.tsx` — 卡片骨架屏：

```tsx
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={`rounded-xl border bg-card p-4 animate-pulse ${className}`}>
      <div className="skeleton-block h-4 w-2/3 mb-3" />
      <div className="skeleton-block h-3 w-full mb-2" />
      <div className="skeleton-block h-3 w-4/5" />
    </div>
  );
}
```

创建 `src/components/ui/skeleton-list.tsx` — 列表骨架屏：

```tsx
export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <div className="skeleton-block h-10 w-10 rounded-lg shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-block h-4 w-1/3" />
            <div className="skeleton-block h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
```

在 `src/components/ui/index.ts` 中导出。

### 任务 6.2: 全局空状态组件

创建 `src/components/ui/empty-state.tsx`：

```tsx
import { ReactNode } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4", className)}>
      {icon && (
        <div className="mb-4 text-muted-foreground/30">
          {icon}
        </div>
      )}
      <h3 className="text-base font-medium text-muted-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground/60 text-center max-w-xs mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
```

### 任务 6.3: 全局替换骨架屏和空状态

扫描项目中所有 loading 和 empty 状态：

1. **项目列表页** (`src/features/projects/projects-client.tsx`)：
   - Loading 状态：用 `<SkeletonList rows={3} />` 替换
   - 空状态：用 `<EmptyState icon={<FolderOpen />} title="暂无项目" description="创建你的第一个视频转场项目" action={{ label: "创建项目", onClick: ... }} />` 替换

2. **画布页面**：任何 loading/empty 状态都用统一组件

3. **结果墙/资产面板**：同理替换

### 任务 6.4: 按钮和卡片交互增强

检查 `src/components/ui/button.tsx`，确保有：
```tsx
// hover: 轻微放大
// active: 轻微缩小
// disabled: 降低透明度
// transition-all duration-150
```

在 `globals.css` 中已有 `.motion-card` 和 `.shimmer-button` 等 utility，确保这些类被实际使用。

在 `src/components/ui/card.tsx` 中确保有 hover 效果：
```tsx
className="rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
```

### 任务 6.5: 输入框 focus 发光效果

确保 `src/components/ui/input.tsx` 有 focus 环：
```tsx
className="focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-1 transition-shadow duration-200"
```

### 任务 6.6: 全站页面交互审查

逐页检查并增强：

| 页面 | 检查项 |
|------|--------|
| `/projects` 项目列表 | 卡片 hover 上浮、创建按钮 shimmer、空状态统一 |
| `/projects/[id]` 画板 | 节点 hover 效果、Handle 热区、Prompt 灵感库入口、时间线引导 |
| `/settings` 设置页 | 表单 focus 发光、保存按钮 loading 状态 |
| 登录页 | 输入框 focus、按钮 hover、错误 Toast |

对于每个页面，确保：
1. 无 `alert()` 调用
2. Loading 状态有骨架屏
3. 空状态有引导组件
4. 按钮有 hover/active 微交互
5. 错误有 Toast 反馈

---

## 验证清单（Round 5+6 完成后）

- [ ] 素材节点显示缩略图 + 首帧/尾帧标签
- [ ] 模板节点显示分类 Badge + Prompt 预览
- [ ] 生成节点有进度条 + 状态图标动画
- [ ] 结果节点 hover 自动播放视频 + 评分显示
- [ ] 连线有渐变色（从 source 节点色到 target 节点色）
- [ ] 连线有流动动画
- [ ] `connectionRadius` 生效，拖线更容易
- [ ] Handle 光标为 crosshair，hover 放大发光
- [ ] 时间线有空状态引导
- [ ] 时间线片段有缩略图
- [ ] 导出有进度条
- [ ] 骨架屏组件可复用
- [ ] 空状态组件可复用
- [ ] 全站无 `alert()` 调用
- [ ] 按钮有 hover/active 微交互
- [ ] 卡片 hover 上浮
- [ ] 输入框 focus 发光
- [ ] `npm run lint` 无警告
- [ ] `npm run build` 通过
- [ ] 浏览器中全链路烟测通过
- [ ] 密钥扫描无泄露（`git diff --cached | grep -i "sk-\|api_key\|secret"` 无输出）
