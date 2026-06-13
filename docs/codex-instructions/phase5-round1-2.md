# Phase 5 Round 1 & 2 — Codex 开发指令

> **发给 Codex 之前请确认：** 本文件覆盖 Round 1（Bug修复+Toast）和 Round 2（数据库+API+Seed）。
> Round 3-6 另行发布。

---

## Round 1: Bug 修复 + Toast 组件 + 节点样式统一

### 任务 1.1: 安装并集成 sonner Toast

**背景：** 项目中大量使用 `alert()` 做错误提示，体验很差。用 `sonner` 替换全部 `alert()`。

**步骤：**

1. 安装 sonner：
```bash
npm install sonner
```

2. 在 `src/components/providers.tsx` 中引入 `<Toaster />`：
```tsx
import { Toaster } from "sonner";

// 在 SessionProvider 内部、QueryClientProvider 之后添加：
<Toaster 
  position="top-right"
  richColors
  duration={4000}
/>
```

3. 创建 `src/lib/toast.ts` 工具函数：
```ts
import { toast } from "sonner";

export const showToast = {
  success: (msg: string) => toast.success(msg),
  error: (msg: string) => toast.error(msg),
  warning: (msg: string) => toast.warning(msg),
  info: (msg: string) => toast.info(msg),
};
```

4. **全局搜索 `alert(` 并替换**：把所有 `alert(...)` 调用替换为 `showToast.error(...)` 或对应的 toast 类型。已知位置：
   - `src/features/projects/projects-client.tsx` — 创建项目失败 → `showToast.error(...)`
   - 搜索结果中可能还有其他位置，全部替换

### 任务 1.2: Handle 光标样式 + 热区修复

**背景：** 画板中节点上的连接手柄（Handle）鼠标悬停时光标不正确，且点击热区太小难以操作。

**步骤：**

1. 在 `src/features/canvas/canvas-workspace.tsx` 中，`@xyflow/react/dist/style.css` 的 import 之后，添加一个自定义样式 import：
```tsx
import "./canvas-overrides.css";
```

2. 创建 `src/features/canvas/canvas-overrides.css`：
```css
/* Handle 光标修正 + 热区增大 */
.react-flow__handle {
  cursor: crosshair !important;
  width: 14px !important;
  height: 14px !important;
  border-radius: 50% !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.react-flow__handle::before {
  content: "";
  position: absolute;
  inset: -7px;
  border-radius: 50%;
}

.react-flow__handle:hover {
  transform: scale(1.5);
  box-shadow: 0 0 10px rgba(148, 163, 184, 0.5);
}

/* 连线动画 */
.react-flow__edge-path {
  stroke-dasharray: 5 5;
  animation: flowDash 0.5s linear infinite;
}

@keyframes flowDash {
  to {
    stroke-dashoffset: -10;
  }
}

/* 增大连接检测半径 */
.react-flow__connection-line {
  stroke: theme("colors.primary.DEFAULT");
  stroke-width: 2;
}
```

3. 在 `src/features/canvas/canvas-workspace.tsx` 中，找到 `<ReactFlow>` 组件，确认或添加 `connectionRadius={50}` 属性：
```tsx
<ReactFlow
  // ... 其他 props
  connectionRadius={50}
  // ...
/>
```

### 任务 1.3: 节点颜色编码 + 样式统一

**背景：** 不同类型节点（素材/模板/生成/结果）应通过颜色区分，便于快速识别。

**步骤：**

修改 `src/features/canvas/nodes/base-node.tsx`：

1. 将 `rounded-2xl` 改为 `rounded-xl`

2. 根据节点类型添加边框颜色和选中样式。在 `BaseNode` 组件中添加一个 `colorScheme` 计算：
```tsx
const colorSchemes = {
  asset: "border-emerald-400/60",
  template: "border-violet-400/60",
  generation: "border-sky-400/60",
  result: "border-amber-400/60",
} as const;

const accentColors = {
  asset: "bg-emerald-400",
  template: "bg-violet-400",
  generation: "bg-sky-400",
  result: "bg-amber-400",
} as const;
```

3. 将 `border-transparent` 改为根据 `type` 动态设置边框颜色。选中时使用 `ring-2 ring-primary scale-[1.02]`。

4. 修改各节点文件中的 `Handle` 组件，添加 `style` 属性使 Handle 颜色与节点类型匹配：
```tsx
<Handle
  type="source"
  position={Position.Right}
  style={{ backgroundColor: "#a78bfa" }} // 根据类型取色
/>
```

### 任务 1.4: 全局替换 `alert()` 为 Toast

用 `grep -rn "alert(" src/` 找出所有 `alert()` 调用，逐个替换为：
```tsx
import { showToast } from "@/lib/toast";
showToast.error("错误信息");
showToast.success("成功信息");
```

---

## Round 2: 数据库 + API + Seed 脚本

### 任务 2.1: Prisma Schema 新增 PromptAsset 表

在 `prisma/schema.prisma` 末尾添加：

```prisma
model PromptAsset {
  id           String   @id @default(cuid())
  category     String
  tags         Json     @default("[]")
  title        String
  promptZh     String                     @db.Text
  promptEn     String?                    @db.Text
  description  String?
  difficulty   String   @default("medium")
  source       String?
  referenceUrl String?
  usageCount   Int      @default(0)
  isActive     Boolean  @default(true)
  sortOrder    Int      @default(0)
  createdAt    DateTime @default(now())   @map("created_at")
  updatedAt    DateTime @updatedAt        @map("updated_at")

  @@index([category, isActive])
  @@index([difficulty])
  @@map("prompt_assets")
}
```

执行迁移：
```bash
npx prisma migrate dev --name add_prompt_assets
```

### 任务 2.2: 编写 Seed 脚本

**关键：** Prompt 资产数据源文件已写好，位于 `docs/prompt-assets/` 目录下，共 221 条分成 8 个分类。

**步骤：**

1. 创建 `prisma/seed-prompt-assets.ts`，从 `docs/prompt-assets/` 读取并解析所有 prompt 文件。

**重要：** 由于 seed 脚本运行在 Node.js 环境，且 prompt 文件是 markdown 格式，你需要：

- 在 seed 脚本中手工定义 prompts 数组（不要尝试运行时解析 markdown 文件，太复杂且不可靠）
- 从以下 8 个文件提取数据：
  - `docs/prompt-assets/01-glitch/prompts.md` → category: "glitch"
  - `docs/prompt-assets/02-dissolve/prompts.md` → category: "dissolve"
  - `docs/prompt-assets/03-particle/prompts.md` → category: "particle"
  - `docs/prompt-assets/04-3d-orbit/prompts.md` → category: "3d-orbit"
  - `docs/prompt-assets/05-light-leak/prompts.md` → category: "light-leak"
  - `docs/prompt-assets/06-smear/prompts.md` → category: "smear"
  - `docs/prompt-assets/07-morph/prompts.md` → category: "morph"
  - `docs/prompt-assets/08-cinematic/prompts.md` → category: "cinematic"

每条 prompt 的数据结构：
```typescript
interface SeedPrompt {
  category: string;
  tags: string[];
  title: string;
  promptZh: string;
  promptEn: null; // 如果有英文就填，没有就 null
  description: string;
  difficulty: "easy" | "medium" | "hard";
  source: string;
}
```

**⚠️ 重要提醒：** 221 条 prompt 数据量非常大，不能在 seed 文件中全部手写。正确的做法是：

**方案 A（推荐）:** 在 `prisma/seed.ts` 中动态读取 `docs/prompt-assets/` 下的 markdown 文件并解析每条 prompt。

解析规则（每个 prompt markdown 块的结构）：
```
## SMEAR-001 / 基础运动模糊转场 / Easy

**标签**: 运动模糊, 水平摇镜, 速度感, 入门
**适用场景**: 跑步、骑行、赛车等运动场景切换
**来源**: 运动模糊基础公式

```
@图片1 ... @图片2 ...

转场逻辑：...
```
```

你需要写一个解析函数 `parsePromptMarkdown(content: string, category: string)` 来提取：
- 编号（如 SMEAR-001）
- 标题（如 "基础运动模糊转场"）
- 难度（Easy → "easy", Medium → "medium", Hard → "hard"）
- 标签（从 "**标签**:" 行解析，逗号分割）
- 适用场景（从 "**适用场景**:" 行解析）
- 来源（从 "**来源**:" 行解析）
- promptZh（代码块中的完整 prompt 文本）

然后在 `seed.ts` 中引入这个解析函数，遍历所有 8 个文件。

**方案 B（备选）:** 如果解析太复杂，可以写一个 JSON 文件 `prisma/prompt-assets-data.json`，把 221 条 prompt 用 JSON 数组存储，seed 脚本直接 import。

无论哪种方案，seed 逻辑都需要：
```typescript
for (const prompt of allPrompts) {
  await prisma.promptAsset.upsert({
    where: { 
      // 使用 title + category 组合作为唯一标识
      // 需要在 schema 中加 @@unique([title, category])
    },
    update: { ...prompt },
    create: { ...prompt },
  });
}
```

**重要：** 需要先在 `prisma/schema.prisma` 中添加 `@@unique([title, category])`，然后重新生成迁移。

**注意：** 221 条 prompt 文件已在 `docs/prompt-assets/` 目录下完整编写好了，不要重新生成或修改这些文件。你只需要编写解析和 seed 逻辑。

3. 修改 `prisma/seed.ts`，在现有的 seed 逻辑末尾添加：
```typescript
import { seedPromptAssets } from "./seed-prompt-assets";
// 在现有 seed 逻辑最后：
await seedPromptAssets();
```

4. 更新 `package.json` 的 seed 配置（如果需要）：
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

5. 执行 seed 验证：
```bash
npx prisma db seed
```

### 任务 2.3: API 路由 — Prompt 资产库

#### GET /api/prompt-assets

创建 `src/app/api/prompt-assets/route.ts`：

```typescript
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/prompt-assets?category=glitch&search=RGB&difficulty=easy
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const difficulty = searchParams.get("difficulty");

  const where: any = { isActive: true };
  
  if (category) where.category = category;
  if (difficulty) where.difficulty = difficulty;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { promptZh: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const prompts = await prisma.promptAsset.findMany({
    where,
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      category: true,
      tags: true,
      title: true,
      promptZh: true,
      promptEn: true,
      description: true,
      difficulty: true,
      source: true,
      referenceUrl: true,
      usageCount: true,
    },
  });

  // 按 category 分组
  const grouped = prompts.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {} as Record<string, typeof prompts>);

  return Response.json({ prompts, grouped, total: prompts.length });
}
```

#### GET /api/prompt-assets/[id]

创建 `src/app/api/prompt-assets/[id]/route.ts`：

```typescript
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const prompt = await prisma.promptAsset.findUnique({
    where: { id: params.id },
  });
  
  if (!prompt) {
    return Response.json({ error: "Prompt not found" }, { status: 404 });
  }
  
  return Response.json({ prompt });
}
```

#### POST /api/prompt-assets/[id]/apply

在同一个文件 `src/app/api/prompt-assets/[id]/route.ts` 中添加：

```typescript
export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const prompt = await prisma.promptAsset.update({
    where: { id: params.id },
    data: { usageCount: { increment: 1 } },
  });
  
  return Response.json({ prompt });
}
```

### 任务 2.4: 资产上传扩展支持视频

修改 `src/app/api/assets/upload/route.ts`（如果存在），或找到现有的上传 API。

确保上传接口接受视频格式：
- 支持的 MIME 类型增加：`video/mp4`, `video/quicktime`, `video/x-msvideo`, `video/webm`
- 文件大小限制：视频最大 500MB
- 上传后生成缩略图（可选，但要返回 thumbnailUrl）

如果现有上传 API 不支持视频，添加对应的 contentType 检测和存储逻辑。

---

## 验证清单（Round 1+2 完成后）

- [ ] `npm run lint` 无警告
- [ ] `npm run build` 通过
- [ ] `npx prisma migrate dev` 通过，含 `prompt_assets` 表
- [ ] `npx prisma db seed` 通过，数据库中有 221 条 prompt 记录
- [ ] `curl http://localhost:3000/api/prompt-assets` 返回 200 + JSON 数据
- [ ] `curl http://localhost:3000/api/prompt-assets?category=glitch` 只返回 glitch 分类
- [ ] `curl "http://localhost:3000/api/prompt-assets?search=RGB"` 返回匹配的 prompt
- [ ] `curl -X POST http://localhost:3000/api/prompt-assets/{id}/apply` 使 usageCount +1
- [ ] 浏览器中操作画布 Handle，光标为 crosshair
- [ ] Handle hover 时放大 + 发光
- [ ] 节点边框颜色按类型区分：素材绿/模板紫/生成蓝/结果琥珀
- [ ] 全站无 `alert()` 调用
- [ ] Toast 弹出位置为右上角，4 秒自动消失
