# Phase 5 优化计划：提示词资产库与画板专业化

**创建时间：** 2026-06-12  
**状态：** 待 Review  
**预计工作量：** 4-6 轮 Codex 迭代

---

## 一、Bug 修复（优先）

### 1.1 画布项目 API 500 错误 ✅ 已修复
- **原因：** Prisma `Asset.sizeBytes` 为 `BigInt`，`Response.json()` 无法序列化
- **修复：** `GET /api/projects/[id]` 中对 asset 做 `sizeBytes: Number(asset.sizeBytes)` 转换，并用 `JSON.parse(JSON.stringify(...))` 包裹整个响应对象
- **文件：** `src/app/api/projects/[id]/route.ts`

### 1.2 画布 Handle 光标样式错误
- **现象：** 鼠标悬停在节点的连接手柄上时，光标仍是抓取拖动样式，没有切换为箭头
- **原因：** `@xyflow/react` 的 Handle 组件默认样式覆盖不正确
- **修复方向：**
  - 在全局 CSS 中为 `.react-flow__handle` 添加 `cursor: crosshair` 或 `cursor: pointer`
  - 确保 Handle 的 z-index 高于节点拖动区域
  - 检查 `base-node.tsx` 中节点容器的 `cursor-grab` 是否覆盖了 Handle 的 cursor

### 1.3 连线操作困难
- **现象：** Handle 太小，很难精准拖出连线
- **修复方向：**
  - 增大 Handle 点击热区（保持视觉大小不变，扩大 `::before` 伪元素的 padding 到至少 12px）
  - Handle 视觉尺寸从默认 ~8px 增加到 12px
  - 添加 Handle hover 时发光放大效果（`hover:scale-150` + glow shadow）
  - 连线时显示接近的 Handle，降低操作难度（`connectionRadius` 增大到 50px）

---

## 二、提示词资产库（核心功能）

### 2.1 目标
构建一个内置的、按分类组织的 AI 视频转场提示词资产库，用户可在画板顶栏一键调出，搜索/筛选/预览提示词，选中后直接应用到当前生成节点。

### 2.2 提示词收集策略

按以下来源和分类收集 50+ 条高质量转场 Prompt：

#### 分类结构（8 大类）
```
prompts/
├── 01-glitch/          # 数码故障类：Glitch、Data Moshing、信号干扰
├── 02-dissolve/        # 柔光溶解类：淡入淡出、粒子消散、烟雾过渡
├── 03-particle/        # 粒子重组类：碎片飞散、像素分解、元素重组
├── 04-3d-orbit/        # 3D 空间运镜类：环绕、旋转、空间转换
├── 05-light-leak/      # 漏光绽放类：炫光、胶片漏光、镜头光晕
├── 06-smear/           # 动态涂抹类：运动模糊拖尾、拉伸变形
├── 07-morph/           # 平滑形变类：形状渐变、材质转换、季节更替
└── 08-cinematic/       # 电影感叙事类：蒙太奇、匹配剪辑、一镜到底
```

每条 Prompt 包含：中文标题、中文 Prompt、英文 Prompt、适用场景、难度、标签、参考效果描述。

#### 收集来源
- GitHub: awesome-seedance（250+ prompts）、awesome-seedance-2-prompts（3752+ prompts）
- Atlas Cloud Seedance 2 Prompt Library（1700+ prompts）
- promptsref.com Seedance 2.0 库
- 抖音/TikTok 爆款转场效果拆解
- Seedance 官方文档和案例
- 社区精选（X/Twitter、微信群、即刻）

### 2.3 Seedance 提示词规范设计

所有 Prompt 模板需符合 Seedance 2.0 官方规范：

#### 核心公式
```
[镜头类型] + [主体描述] + [核心动作] + [镜头运动] + [场景/背景] + [光影/风格] + [画质控制] + [约束词]
```

#### 设计原则
1. **动作外化**：用具体可视化动作替代抽象情绪的形容词
2. **运镜明确**：每条必须指定至少一种运镜方式（推/拉/跟随/环绕/固定/一镜到底）
3. **分时段写入**：4 秒以上视频按 `0-Xs / X-Ys / Y-Zs` 分段描述
4. **约束词必须**：`面部稳定不变形` / `动作连贯不抽搐` / `无跳切无闪烁`
5. **参考系明确**：有参考图/视频时用 `@首帧` `@尾帧` 语法标注
6. **情绪外化对照**：悲伤→低头、颤抖；紧张→看手表、敲桌子；愤怒→握拳、紧绷

#### 转场专用增强原则
- **首尾帧锁定**：`以上传图片作为首帧画面…以上传图片作为尾帧画面…首帧自然顺滑过渡到尾帧`
- **中间桥接**：描述首帧到尾帧之间的具体转场机制（物理/数字/光学/空间/粒子）
- **过渡时长控制**：明确转场发生的时段，如 `前 1 秒保持首帧画面，1-3 秒执行转场动画，最后 1 秒定格尾帧`
- **禁止描述**：不要水印、Logo、字幕、文字叠加、人物变形

### 2.4 数据库设计

新增表 `prompt_asset`：

```prisma
model PromptAsset {
  id           String   @id @default(cuid())
  category     String                     // 分类: glitch/dissolve/particle/3d-orbit/light-leak/smear/morph/cinematic
  tags         Json     @default("[]")    // 标签数组: ["故障","抖音爆款","快节奏"]
  title        String                     // 中文标题
  promptZh     String                     // 中文 Prompt
  promptEn     String?                    // 英文 Prompt
  description  String?                    // 适用场景描述
  difficulty   String   @default("medium") // easy/medium/hard
  source       String?                    // 来源: "官方文档"/"社区精选"/"抖音拆解"/"GitHub"
  referenceUrl String?                    // 参考视频链接
  usageCount   Int      @default(0)      // 使用次数
  isActive     Boolean  @default(true)    // 是否启用
  sortOrder    Int      @default(0)       // 排序
  createdAt    DateTime @default(now())   @map("created_at")
  updatedAt    DateTime @updatedAt        @map("updated_at")

  @@index([category, isActive])
  @@index([difficulty])
  @@map("prompt_assets")
}
```

### 2.5 Seed 数据

写 `prisma/seed-prompt-assets.ts`，预置 50+ 条经过 Seedance 规范优化的转场 Prompt。

示例结构：
```typescript
const prompts = [
  {
    category: "glitch",
    tags: ["数码故障", "信号干扰", "RGB 分离", "抖音爆款"],
    title: "RGB 通道分离转场",
    promptZh: `固定镜头。@图片1作为首帧画面，@图片2作为尾帧画面。
0-1s：首帧画面出现轻微的水平扫描线抖动和色差边缘。
1-3s：画面发生剧烈的 RGB 三通道横向分离，红绿蓝三色错位偏移量逐渐增大至最大 40 像素，
同时叠加纵向信号撕裂条纹和随机方块噪点。画面内容在色彩分离的峰值瞬间无缝切换至尾帧内容。
3-4s：RGB 通道快速归位重合，扫描线消失，画面稳定为尾帧画面。
全程 24fps 电影感质感，轻微的胶片颗粒，深色背景上故障效果更明显。
面部稳定不变形，无跳切无闪烁，无水印无文字。`,
    promptEn: `...`,
    description: "适合潮流、科技感内容转场，节奏快、视觉冲击强",
    difficulty: "medium",
    source: "社区精选 + Seedance 规范改写"
  },
  // ... 50+ 条
]
```

### 2.6 UI 交互

#### 画板顶栏新增按钮
在 `CanvasTopbar` 中增加「Prompt 灵感库」按钮（灯泡图标）：

```tsx
<Button variant="outline" onClick={() => setPromptLibraryOpen(true)}>
  <Lightbulb className="h-4 w-4" />
  Prompt 灵感库
</Button>
```

#### 弹出面板设计
- **布局**：右侧滑出 Panel（Sheet/Drawer），宽度约 480px
- **顶部搜索栏**：关键词搜索，实时筛选
- **左侧分类导航**：8 个分类图标 + 计数 badge
- **右侧 Prompt 卡片列表**：
  - 卡片显示标题、分类、难度、标签
  - hover 时预览完整 Prompt 文本
  - 点击「应用」按钮 → 填入当前画布选中生成节点的 prompt 字段
  - 或拖拽到生成节点上应用
- **已应用标记**：`usageCount` 自动递增

---

## 三、VLM 视频识别 → Prompt 优化

### 3.1 目标
用户上传一段参考转场视频，调用豆包 VLM（`doubao-seed-2-0-pro-260215`）分析视频中的转场技巧、运镜方式、光照变化等，自动生成结构化的转场 Prompt 描述，然后自动填入 Prompt 编辑器。

### 3.2 技术方案

#### 模型能力确认
`doubao-seed-2-0-pro-260215`（豆包 2.0 Pro）的视频理解能力：
- 在 VideoMME 基准上超越 Gemini 3 Pro
- TVBench 时序理解行业领先
- EgoTempo 运动感知超越人类
- MotionBench 运动理解领先 Gemini 3 Pro

#### DMXAPI 调用方式
通过 DMXAPI 的 OpenAI 兼容接口调用，模型支持视频输入：
```
POST https://www.dmxapi.cn/v1/chat/completions
Authorization: Bearer sk-xxx

{
  "model": "doubao-seed-2-0-pro-260215",
  "messages": [
    {
      "role": "system",
      "content": "你是一个专业的视频转场分析助手。分析视频中的转场技巧并输出结构化描述。"
    },
    {
      "role": "user",
      "content": [
        {
          "type": "video_url",
          "video_url": { "url": "https://..." }
        },
        {
          "type": "text",
          "text": "请分析这个转场视频..."
        }
      ]
    }
  ]
}
```

#### 后端 API
新增 `POST /api/prompts/analyze-video`：

- **输入：** `{ videoUrl: string, style?: string }`
- **处理流程：**
  1. 接收视频 URL（用户上传到 `/api/assets/upload` 后的地址）
  2. 调用 DMXAPI `doubao-seed-2-0-pro-260215`，携带 system prompt 要求输出结构化描述
  3. VLM 返回转场分析结果
  4. 解析结果，输出包含以下字段的结构化 JSON：
     - `transitionType`：转场类型
     - `cameraMovement`：运镜方式
     - `lightingChange`：光照变化
     - `paceDescription`：节奏描述
     - `keyElements`：关键视觉元素
     - `generatedPrompt`：根据分析结果自动生成的 Seedance 格式 Prompt
  5. 返回给前端

#### System Prompt 设计
```
你是一个专业的AI视频转场分析助手。分析给定视频中的转场效果，然后输出一个JSON对象。

你必须包含以下字段：
1. transitionType: 转场类型（如 数码故障/柔光溶解/粒子重组/3D环绕/漏光绽放/动态涂抹/平滑形变/电影感叙事）
2. cameraMovement: 运镜方式（如 推近/拉远/跟随/环绕/固定/一镜到底/摇镜/俯拍）
3. lightingChange: 光照变化描述（色温、明暗、色调的过渡方式）
4. paceDescription: 节奏描述（快/慢/由慢到快/由快到慢）
5. keyElements: 关键视觉元素数组（如 ["粒子飞散","颜色渐变","空间旋转"]）
6. generatedPrompt: 根据Seedance 2.0提示词规范，生成一个可直接用于首尾帧转场的提示词。
   要求：分时段描述（每个时段描述画面内容和镜头运动）、明确转场机制、加入约束词。

请用中文输出。确保generatedPrompt可以直接用于doubao-seedance-2.0 API的首尾帧视频生成。
```

#### 前端交互
- 在 Prompt 工厂页面和画板侧边栏各加一个「视频分析」入口
- 上传参考视频 → 调用分析 API → 显示转场分析结果 → 点击「应用 Prompt」→ 填入当前模板/节点
- 支持手动编辑分析结果后再应用

---

## 四、画板专业化优化

### 4.1 统一交互规范
- 所有节点圆角统一为 `rounded-xl`，阴影统一 `shadow-md`
- 节点类型用颜色区分：
  - 素材节点：绿色边框 `border-emerald-400/60`
  - 模板节点：紫色边框 `border-violet-400/60`
  - 生成节点：蓝色边框 `border-sky-400/60`（运行中变橙色脉冲）
  - 结果节点：琥珀色边框 `border-amber-400/60`
- 选中状态：`ring-2 ring-primary` + 微微放大 `scale-[1.02]`

### 4.2 节点增强
- 素材节点：显示缩略图预览
- 模板节点：显示分类标签和 Prompt 前 80 字预览
- 生成节点：进度条 + 状态图标（旋转/勾/叉）+ 实时日志
- 结果节点：内嵌视频播放器（hover 自动播放）

### 4.3 侧边栏增强
- 素材面板：数量角标、上传拖拽区域优化、空状态引导
- 模板面板：搜索框过滤、分类 Tab 切换
- 生成面板：模型选择器、参数配置（分辨率/时长/音频）
- 结果面板：排序（时间/评分）、筛选（模型/状态）

### 4.4 连线优化
- Handle 视觉尺寸 12px，热区 24px
- 连线渐变色：从 source 节点颜色渐变到 target 节点颜色
- 连线动画：粒子流动效果
- 增大 `connectionRadius` 到 50px

### 4.5 时间线增强
- 片段缩略图预览
- 拖拽排序时流畅动画
- 空时间线引导：从结果墙拖入
- 导出进度条和状态提示

---

## 五、全局 UI 专业化

### 5.1 全局 Toast 组件
- 替换所有 `alert()` 调用
- 支持类型：success / error / warning / info
- 位置：右上角，自动消失 3-5 秒
- 动画：从右侧滑入 + 淡入
- 实现：基于 `sonner` 或自建 Context + Portal

### 5.2 所有页面交互增强
- 按钮 hover/active 微交互（缩放 1.02/0.98）
- 卡片 hover 上浮效果（`translateY(-2px)` + 阴影加深）
- 输入框 focus 发光边框
- 骨架屏统一组件（`<Skeleton />`）
- 空状态统一组件（插画 + 引导文案）

---

## 六、API 与后端新增

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/prompt-assets` | GET | 获取 Prompt 资产库列表，支持 `?category=&search=&difficulty=` |
| `/api/prompt-assets/[id]` | GET | 获取单条 Prompt 资产详情 |
| `/api/prompt-assets/[id]/apply` | POST | 记录使用次数 +1 |
| `/api/prompts/analyze-video` | POST | VLM 视频转场分析，返回结构化 Prompt |
| `/api/assets/upload` | POST | 扩展支持视频格式上传（MP4/MOV/AVI） |

---

## 七、执行顺序

### Round 1: Bug 修复 + 基础交互优化
1. Handle 光标样式修复
2. Handle 热区增大 + 连线优化
3. 节点颜色编码统一
4. Toast 组件替换所有 alert()

### Round 2: 数据库 + API
1. Prisma schema 新增 `PromptAsset` 表
2. `migration` + seed 脚本
3. API 路由：`/api/prompt-assets`
4. 资产上传扩展支持视频

### Round 3: Prompt 资产库
1. 收集 + 整理 50+ 条提示词
2. 按 Seedance 规范改写所有 Prompt
3. 编写 `prisma/seed-prompt-assets.ts`
4. 执行 seed 验证

### Round 4: VLM 视频分析
1. `POST /api/prompts/analyze-video` 实现
2. DMXAPI 视频理解调用
3. System prompt 调优
4. 前端视频分析入口

### Round 5: UI 面板 + 集成
1. Prompt 灵感库弹窗面板
2. 分类导航 + 搜索 + 卡片列表
3. 一键应用 + 拖拽应用
4. 画板顶栏按钮集成

### Round 6: 全站 UI 专业化
1. 全局骨架屏
2. 空状态插画
3. 卡片/按钮交互增强
4. 时间线预览 + 导出优化
5. 全链路浏览器烟测

---

## 八、验证标准

- [ ] `npx prisma migrate dev` 通过
- [ ] `npx prisma db seed` 通过，含 50+ 条 Prompt 资产
- [ ] `npm run lint` 无警告
- [ ] `npm run build` 通过
- [ ] Handle 光标显示为 `crosshair`，点击热区 >= 24px
- [ ] 连线可轻松拖出，`connectionRadius` >= 50px
- [ ] Prompt 灵感库面板正常打开/关闭
- [ ] Prompt 搜索、筛选、分类切换正常
- [ ] 点击「应用」后生成节点 prompt 字段正确填入
- [ ] VLM 视频分析返回结构化 JSON
- [ ] 上传参考视频 → 分析 → 生成 Prompt → 应用 → 生成视频，全链路跑通
- [ ] 全站无 `alert()` 调用，统一使用 Toast
- [ ] 密钥扫描无泄露

---

## 九、参考资源

- [Seedance 2.0 五维提示词架构法](https://www.uisdc.com/seedance-2-10)
- [Seedance 2.0 Prompt Guide](https://www.seedance.tv/blog/seedance-2-0-prompt)
- [awesome-seedance — GitHub](https://github.com/ZeroLu/awesome-seedance)
- [awesome-seedance-2-prompts — 3752+ prompts](https://github.com/YouMind-OpenLab/awesome-seedance-2-prompts)
- [Seedance 2 Prompt Library — Atlas Cloud](https://www.atlascloud.ai/prompts-hub/seedance-2-prompt)
- [Seedance 2.0 Prompt Library — promptsref](https://promptsref.com/model/seedance-2.0)
- [Seedance 官方提示词教程](https://prompthub.xin/en/ai-news/doubao-seedance-2-official-prompt-engineering-guide)
- [Seedance 1.0/2.0 Prompt Guide — Higgsfield](https://higgsfield.ai/blog/seedance-prompting-guide)
- [DMXAPI 模型列表](https://dmxapi.cn/models.html)
- [Seedance 2.0 首尾帧 API 文档](https://doc.dmxapi.cn/doubao-seedance-2-0-first-last-frame-video.html)
