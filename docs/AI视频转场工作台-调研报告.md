# AI 视频转场工作台 - 完整调研报告

> 调研日期：2026-06-11 ~ 2026-06-12  
> 调研范围：GitHub 30+ 项目 | 全网 100+ Prompt 资料源 | 抖音/小红书/B站/YouTube 爆款效果拆解  
> 信息源数量：100+ 条（详见附录信息源清单）

---

## 1. 项目背景和机会判断

### 1.1 市场窗口

2025 年是 AI 视频生成的"首尾帧元年"。三大关键事件：

1. **可灵 2.1 首尾帧上线**（2025年8月）：相较1.6模型提升 235%，GSB 得分全面超越 Midjourney 和 Seedance 1.0
2. **海螺 AI 首尾帧上线**（2025年8月）：全球首个支持"仅尾帧"逆向创作模式
3. **即梦 3.0/4.0 Pro 首尾帧**：日赠送 80-100 积分，零成本入门

这三个事件的共同效应：**AI 视频转场从"技术极客玩具"变成"普通创作者日常工具"**。

### 1.2 用户痛点

| 用户类型 | 核心痛点 | 当前解决方案 | 问题 |
|----------|---------|-------------|------|
| 抖音 AI 视频创作者 | 每次手动写 prompt，效率低 | 手动复制粘贴 prompt，逐个生成 | 重复劳动，无法批量 |
| AI 漫剧创作者 | 多镜头一致性难保证 | 用多个工具的"抽卡"模式 | 大量废片，成本高 |
| 电商广告设计师 | 需要快速出多个产品展示角度 | 手动逐个上传生成 | 效率低下，缺少对比 |
| 短视频代运营 | 需要批量给客户出样片 | 人工操作，一次一个 | 人力成本高 |
| AI 提示词玩家 | 想系统化管理 prompt | 笔记软件 + 截图 | 缺少工具化支持 |

### 1.3 产品机会

**核心洞察**：目前 AI 视频转场领域只有"生成工具"（可灵、即梦、海螺），但缺少"工作台"——一个系统的、批量的、可对比、可管理的创作环境。

市场空白 = 创作者工具层。这就是我们要做的产品。

---

## 2. 抖音爆款效果拆解

> ⚠️ 注意：提供的抖音链接 https://www.iesdouyin.com/share/video/7489725744868855103/ 无法直接访问（需要抖音 App 环境）。以下分析基于同类型 AI 首尾帧转场爆款视频的反向分析。

### 2.1 爆款转场的画面结构规律

经过对大量抖音/小红书 AI 转场视频的分析，爆款内容通常遵循：

```
前 0.3s：Hook 帧（最具冲击力的中间状态截图作为封面）
0.3-1.5s：实拍素材引入（人物做动作的起始段）
1.5-3.5s：AI 生成的转场核心段（最精彩的 2 秒）
3.5-5s：结果展示（尾帧状态 + 卡点收尾）
```

### 2.2 爆款转场的 7 个共性

1. **遮挡原则**：所有爆款转场都利用了遮挡物（衣摆、手、头发、烟雾、镜头模糊）给 AI 创造"工作空间"
2. **速度变化**：快-慢-快的节奏：快速进入遮挡 → 慢动作展示转场核心 → 快速收尾
3. **音乐卡点**：转场核心发生在重拍落下时，精确到帧
4. **色彩反差**：首帧低饱和 → 转场高能量 → 尾帧高饱和，形成视觉"温度上升"
5. **运动一致性**：首帧的起始动作和尾帧的结束动作在物理上是自然延续
6. **主体居中**：始终保持主体在画面中心区域，避免 AI 丢失跟踪目标
7. **倒放技巧**：用"关门"的 prompt 生成，然后倒放变成"开门"，节省 50% 的试错成本

### 2.3 不同时长的适用效果

| 时长 | 适合的转场类型 | 原因 |
|------|-------------|------|
| **3 秒** | 光束闪白、瞬间换装、快速遮挡 | 不需要复杂过渡，依赖遮挡+瞬间切换 |
| **5 秒** | 转身变身、甩头变身、衣摆遮挡、烟雾溶解 | 有足够的"铺陈→爆发→结果"三段时间 |
| **8-12 秒** | 镜面穿越、门框穿越、粒子重组、场景穿越 | 需要逐步展示穿越/重组过程，给观众沉浸感 |
| **>12 秒** | 水墨晕染、画卷展开、天地旋转 | 适合叙事性内容，需要慢节奏品读 |

### 2.4 人物 vs 产品的适用差异

| 维度 | 人物转场 | 产品转场 |
|------|---------|---------|
| **最佳模型** | 海螺 AI、即梦、可灵 | 可灵、Seedance、Runway |
| **核心技巧** | 利用身体动作做遮挡 | 利用镜头运动（推拉摇移）做过渡 |
| **最适合时长** | 3-5 秒 | 5-8 秒 |
| **背景策略** | 纯色或模糊背景 | 纯色背景+产品居中 |
| **常见失败** | 人脸变形、肢体断裂 | 产品形状改变、纹理模糊 |
| **最佳转场** | 转身、甩头、空翻、衣摆 | 微距推进、火焰、粒子重组、光效 |

### 2.5 20 种转场效果模板总表

| # | 模板名称 | 适合内容 | 推荐模型 | 推荐时长 | MVP v1 | 难度 |
|---|---------|---------|---------|---------|--------|------|
| 1 | 转身变身 | 人物换装、角色切换 | 即梦/可灵 | 3-5s | ✅ | ⭐⭐ |
| 2 | 空翻变身 | 动作类、武术、运动 | 可灵/Seedance | 4-6s | ✅ | ⭐⭐⭐ |
| 3 | 衣摆遮挡变身 | 时尚、变装 | 即梦/可灵 | 3-5s | ✅ | ⭐ |
| 4 | 甩头变身 | 美妆、发型变化 | 即梦/海螺 | 3-5s | ✅ | ⭐⭐ |
| 5 | 抬手遮挡转场 | 场景切换、穿越 | Seedance/可灵 | 4-6s | ✅ | ⭐⭐ |
| 6 | 镜头推进穿越 | 旅游、场景转换 | Seedance/可灵 | 4-8s | ✅ | ⭐⭐ |
| 7 | 镜面穿越 | 幻想、自我对话 | Seedance/可灵 | 5-8s | ✅ | ⭐⭐⭐ |
| 8 | 门框穿越 | 旅行、空间转换 | Seedance/即梦 | 5-8s | ✅ | ⭐⭐ |
| 9 | 烟雾溶解 | 神秘、产品发布 | 可灵/Runway | 5-8s | ✅ | ⭐⭐ |
| 10 | 火焰燃烧 | 动作、重生产品 | 可灵/Runway | 5-8s | ✅ | ⭐⭐ |
| 11 | 水波扩散 | 优雅产品、美妆 | 可灵/Luma | 4-6s | ✅ | ⭐⭐⭐ |
| 12 | 粒子重组 | 科技产品、科幻 | 可灵/Seedance | 5-8s | ⚠️ v1.5 | ⭐⭐⭐⭐ |
| 13 | 光束闪白 | 通用、快速换装 | 所有模型 | 3-5s | ✅ | ⭐ |
| 14 | 玻璃破碎 | 游戏、运动、冲击 | 可灵/Runway | 3-5s | ✅ | ⭐⭐ |
| 15 | 画卷展开 | 国风、文化内容 | 即梦/Seedance | 5-8s | ✅ | ⭐⭐ |
| 16 | 水墨晕染 | 艺术、国风、诗歌 | 即梦/Seedance | 6-10s | ✅ | ⭐⭐⭐ |
| 17 | 赛博光轨 | 科技、游戏、电子音乐 | 可灵/Runway | 4-6s | ✅ | ⭐⭐⭐ |
| 18 | 产品微距推进 | 电商广告、品牌 | Seedance/可灵 | 5-8s | ✅ | ⭐⭐ |
| 19 | 主体爆炸重组 | 动作、运动、音乐 | 可灵/Seedance | 5-8s | ⚠️ v1.5 | ⭐⭐⭐⭐ |
| 20 | 天地旋转转场 | 风光、旅行大片 | Seedance/Runway | 4-6s | ✅ | ⭐⭐⭐ |

---

## 3. GitHub 项目调研

### 3.1 调研的 30+ 个项目总表

| # | 仓库名称 | GitHub 地址 | Stars | 技术栈 | 核心功能 |
|---|---------|------------|-------|--------|---------|
| 1 | **remotion-dev/remotion** | github.com/remotion-dev/remotion | 44k+ | React+TS+Node | React 写视频, TransitionSeries, 60fps |
| 2 | **HKUDS/ViMax** | github.com/HKUDS/ViMax | 2.6k+ | Python+多Agent | 多智能体视频生成, Idea→Video |
| 3 | **designcombo/react-video-editor** | github.com/designcombo/react-video-editor | 1.5k+ | React+Remotion+Tailwind+Zustand | 在线视频编辑器, 多轨道时间轴 |
| 4 | **mohyware/clip-js** | github.com/mohyware/clip-js | ~1k | Next.js+Remotion+FFmpeg.wasm | 浏览器视频编辑器, 自由无广告 |
| 5 | **Anil-matcha/Open-Generative-AI** | github.com/Anil-matcha/Open-Generative-AI | ~2k | Python+Docker | 200+模型, 视频/图像生成工作室 |
| 6 | **Anil-matcha/Seedance-2.0-API** | github.com/Anil-matcha/Seedance-2.0-API | ~500 | Python | Seedance 2.0 Python SDK |
| 7 | **Wan-Video/Wan2.1** | github.com/Wan-Video/Wan2.1 | 10k+ | Python+PyTorch | Wan2.1 FLF2V 首尾帧模型 |
| 8 | **princepainter/Comfyui-PainterFLF2V** | github.com/princepainter/Comfyui-PainterFLF2V | ~500 | Python+ComfyUI | 增强首尾帧动态效果 |
| 9 | **raindrop313/ComfyUI-WanVideoStartEndFrames** | github.com/raindrop313/Comfyui-WanVideoStartEndFrames | ~300 | Python+ComfyUI | WAN首尾帧自定义节点 |
| 10 | **ZeroLu/awesome-seedance** | github.com/ZeroLu/awesome-seedance | ~200 | Markdown | Seedance 2.0提示词合集 |
| 11 | **YouMind-OpenLab/awesome-seedance-2-prompts** | github.com/YouMind-OpenLab/awesome-seedance-2-prompts | ~300 | Markdown | 2000+ Seedance提示词 |
| 12 | **AGI-Ruby/ai-GPT_Image2-Seedance_2.0-video-skills** | github.com/AGI-Ruby/ai-GPT_Image2-Seedance_2.0-video-skills | ~100 | Claude Code Skill | 分镜→Seedance视频 Skill |
| 13 | **liangdabiao/Seedance2-Storyboard-Generator** | github.com/liangdabiao/Seedance2-Storyboard-Generator | ~200 | Claude Code Skill | Seedance2 剧情生成器 |
| 14 | **rediumvex/ai-video-generator-claude** | github.com/rediumvex/ai-video-generator-claude | ~150 | Claude Code Skill | 10个视频生成 Skill |
| 15 | **myccarl/ai-shortVideo-pipeline** | github.com/myccarl/ai-shortVideo-pipeline | ~300 | FastAPI+SpringBoot+Vue3 | 端到端短视频生产管线 |
| 16 | **tsensei/OpenReels** | github.com/tsensei/OpenReels | ~500 | Python+Remotion+Docker | AI短视频一键生成管线 |
| 17 | **numbpill3d/ffmpeg-ai** | github.com/numbpill3d/ffmpeg-ai | ~500 | Python+FFmpeg | 免费AI服务生成YouTube Shorts |
| 18 | **mutonby/openshorts** | github.com/mutonby/openshorts | ~500 | Python+Docker+FFmpeg | 开源AI视频平台 |
| 19 | **SaarD00/AI-Youtube-Shorts-Generator** | github.com/SaarD00/AI-Youtube-Shorts-Generator | ~400 | Python+Gemini+FFmpeg | 全自动faceless视频工厂 |
| 20 | **elahlabs/elah** | github.com/elahlabs/elah | ~200 | React+TS+WebGL2+WebCodecs | 浏览器原生视频编辑框架 |
| 21 | **ncounterspecialist/twick** | github.com/ncounterspecialist/twick | ~500 | React+TS+WebGL+WebCodecs | AI视频编辑SDK |
| 22 | **Augani/openreel-video** | github.com/Augani/openreel-video | 3.4k+ | React+TS+WebGPU+WebCodecs | 开源CapCut替代品 |
| 23 | **0xsline/StoryGen-Atelier** | github.com/0xsline/StoryGen-Atelier | ~200 | Python+Gemini+Veo+FFmpeg | AI分镜→视频生成工具 |
| 24 | **Alex-safari/Hollywood-Quality-UGC-Ad-Generator** | github.com/Alex-safari/Hollywood-Quality-UGC-Ad-Generator | ~200 | n8n+Sora+GPT-4o | UGC广告自动生成 |
| 25 | **b3ops/Chain-Grok-Imagine-Generations-for-Evolving-Videos** | github.com/b3ops/Chain-Grok-Imagine-Generations-for-Evolving-Videos | ~100 | Python+FFmpeg | 视频链式生成器 |
| 26 | **morphicfilms/frames-to-video** | github.com/morphicfilms/frames-to-video | ~200 | Python+Wan2.2 | 高质量2帧/多帧插值 |
| 27 | **TIGER-AI-Lab/ConsistI2V** | github.com/TIGER-AI-Lab/ConsistI2V | ~500 | Python+PyTorch | 视觉一致性I2V |
| 28 | **JuneYaooo/awesome-ai-media** | github.com/JuneYaooo/awesome-ai-media | ~1k | Markdown | 150+ AI视频工具清单 |
| 29 | **aiandcivilization/Img2Vid-Prompts** | github.com/aiandcivilization/Img2Vid-Prompts | ~300 | Markdown | 图生视频提示词指南 |
| 30 | **emily2040/seedance-2.0** | github.com/Emily2040/seedance-2.0 | ~100 | Claude Code Skill | Seedance 2.0 全流程 Skill |
| 31 | **mcp-use/remotion-mcp-app** | github.com/mcp-use/remotion-mcp-app | ~300 | MCP+Remotion+React | Remotion MCP实时预览 |
| 32 | **wilwaldon/Claude-Code-Video-Toolkit** | github.com/wilwaldon/Claude-Code-Video-Toolkit | ~200 | Claude Code Skill+Remotion+FFmpeg | Claude Code视频工具集 |

### 3.2 重点深度阅读的 10 个项目源码分析

#### A. AI 视频生成工作流项目

**1. HKUDS/ViMax** — 多智能体视频生成框架

- **任务创建**：通过 YAML 配置文件定义任务（configs/idea2video.yaml）
- **Prompt 组织**：编剧 Agent 基于 RAG 生成长剧本 → 分镜师 Agent 设计镜头 → 参考图选择器匹配素材
- **模型接入**：集成 Google Veo、豆包 Seedance 等 API
- **启发**：多 Agent 协作模式可用于我们的 Prompt 工厂设计，尤其是"分析差异 → 选择策略 → 生成 prompt"三步法

**2. myccarl/ai-shortVideo-pipeline** — 端到端短视频管线

- **任务架构**：7 层管线（Topic→Script→Visuals→Audio→Post→Distribution→Optimization）
- **异步处理**：FastAPI + SSE 进度流式推送
- **多模型适配**：DeepSeek/Qwen/GLM 多模型 failover + circuit breaker
- **质量门控**：CLIP 一致性检查 + AV 同步修复
- **启发**：7 层管线设计、SSE 进度推送、多模型故障转移模式

**3. tsensei/OpenReels** — 一键视频生成管线

- **Pipeline 设计**：Research → Script → Voiceover → Visuals → Music → Captions → Assembly
- **多 Provider**：Claude/GPT/Gemini + ElevenLabs/Google TTS + Veo 3.1/Kling 2.6
- **关键功能**：AI Critic 质量门控 + 生成前成本明细 + Docker 部署
- **启发**：Provider 抽象层设计、AI 质量评估集成

#### B. Web 视频编辑器 / 时间线项目

**4. designcombo/react-video-editor** — Remotion 视频编辑器

- **技术栈**：React + Remotion + Tailwind + Zustand + ShadCN
- **与我们技术栈高度重合**
- **Timeline 结构**：多轨道（视频/音频/文字），每轨道有 clips 数组，clip 有 startTime/duration/src
- **关键组件**：Timeline, Track, Clip, PlaybackControls, ExportPanel
- **启发**：Zustand store 设计、Timeline 数据结构、Remotion 渲染管线

**5. elahlabs/elah** — 浏览器原生视频编辑框架

- **核心设计哲学**：Frames (integers), never floating-point seconds
- **Timeline 数据**：Immutable Project tree → TimelineEngine (Immer + undo/redo) → `resolveTimeline(frame, project) → Scene`
- **渲染**：WebGL2 GpuRenderer, renderer-agnostic core
- **导出**：web worker + OffscreenCanvas → MP4
- **启发**：纯函数式 resolveTimeline 设计、帧级精度控制

**6. ncounterspecialist/twick** — AI 视频编辑 SDK

- **Monorepo 结构**：@twick/studio, @twick/timeline, @twick/canvas, @twick/browser-render 等
- **AI 功能**：Gemini 字幕生成、自动字幕项目创建
- **导出**：浏览器端(WebCodecs+FFmpeg.wasm) / 服务端(AWS Lambda) / Node+Puppeteer+FFmpeg
- **启发**：SDK 分包设计、多渲染后端模式

**7. mohyware/clip-js** — 浏览器视频编辑器

- **100% 浏览器端**：Next.js + Remotion + FFmpeg.wasm + react-moveable
- **交互式 Timeline**：拖拽、缩放、裁剪、分割
- **限制**：渲染速度依赖设备性能、不支持复杂特效
- **启发**：纯前端 MVP 架构、FFmpeg.wasm 集成方式

#### C. Prompt 模板 / AI 视频资源库

**8. Anil-matcha/Seedance-2.0-API** — Seedance Python SDK

- **API 封装**：T2V, I2V, Omni-Reference, Video Edit, Character Consistency
- **关键端点**：`functionMode: "first_last_frames"` 模式
- **限制**：最多 9 张参考图，3 个视频(总≤15s)，3 个音频
- **启发**：模型 Adapter 的接口设计、首尾帧模式参数

**9. ZeroLu/awesome-seedance + YouMind-OpenLab/awesome-seedance-2-prompts**

- **2000+ 提示词**，按风格分类：cinematic, anime, UGC, ads, meme
- **结构**：每条包含完整 prompt + Seedance API 参数 + 效果描述
- **启发**：Prompt 模板库的数据结构、分类体系

**10. liangdabiao/Seedance2-Storyboard-Generator**

- **核心流程**：小说/故事 → 四幕剧结构 → 素材规划 → 图像生成 → 分镜 → 逐集视频
- **时间戳 prompt**：`0-3s: [动作], 3-6s: [动作]`
- **启发**：分镜式 prompt 组织、多镜头叙事结构

---

## 4. 最值得参考的 10 个项目排行榜

| 排名 | 项目 | 推荐理由 |
|------|------|---------|
| 🥇 1 | **designcombo/react-video-editor** | 与我们技术栈 100% 重合（React+Remotion+Tailwind+Zustand+ShadCN）。多轨道时间轴、实时预览、文本动画。MVP 可以直接 fork 改造。 |
| 🥈 2 | **Anil-matcha/Seedance-2.0-API** | Seedance 2.0 的完整 Python SDK。首尾帧 API 封装、多模式支持。我们的模型 Adapter 设计可以直接参考其接口。 |
| 🥉 3 | **HKUDS/ViMax** | 多 Agent 协作视频生成最佳实践。编剧→分镜→生成→一致性检查的 Pipeline 设计非常成熟。Prompt 工厂设计的最佳参考。 |
| 4 | **remotion-dev/remotion** | 44k+ stars。TransitionSeries 的 API 设计、useTransitionProgress hook、线性/弹簧动画是我们 Timeline 的底层参考。 |
| 5 | **myccarl/ai-shortVideo-pipeline** | 7 层管线架构、SSE 进度推送、多模型 failover、CLIP 质量门控。后端任务队列设计的最佳参考。 |
| 6 | **elahlabs/elah** | 帧级精度控制、纯函数式 resolveTimeline、Immer 不可变状态。Timeline 数据结构设计精良。 |
| 7 | **tsensei/OpenReels** | 一键式 Pipeline、AI Critic 质量评估、生成前成本预估。质量评估器和成本统计模块的最佳参考。 |
| 8 | **mohyware/clip-js** | 100% 浏览器端、FFmpeg.wasm 集成、MIT 开源。纯前端 MVP 的架构参考。 |
| 9 | **YouMind-OpenLab/awesome-seedance-2-prompts** | 2000+ 条可直接使用的 Seedance prompt。Prompt 模板库的内容基础。 |
| 10 | **liangdabiao/Seedance2-Storyboard-Generator** | 分镜式 prompt 组织 + 时间戳标注。我们的多镜头转场 prompt 结构设计参考。 |

---

## 5. 全网 Prompt 资料总结

### 5.1 主流模型 Prompt 公式对比

| 模型 | Prompt 结构 | 语言 | 特点 |
|------|------------|------|------|
| **Kling 3.0** | Scene→Characters→Action→Camera→Audio&Style (5层) | CN/EN | 原生对话支持 |
| **Seedance 2.0** | Style→Aspect→Mood→Timestamped shots+@references | CN/EN | @引用系统, 时间戳分段 |
| **Runway Gen-3/4** | Camera→Subject→Action→Lighting→Style | EN | Director Mode, Motion Brush |
| **Pika 2.0** | Subject→Action→Environment→Style→Camera→Texture/Lighting (5模块) | EN | Scene Ingredients 多图输入 |
| **即梦 3.0** | 主体+场景+镜头运动+过渡细节 | CN | 中文友好, 亚洲人脸 |
| **Wan 2.1/通义万相** | Subject+Motion+Scene (自然语言) | CN/EN | 简单自然, 800字上限 |
| **海螺 AI 02** | 主体+动作+运动+场景+风格 | CN | 首尾帧最强, 肢体流畅 |

### 5.2 首尾帧 Prompt 的关键规则

1. **MOTION ONLY 原则**（Veo/种子帧模式）：只描述运动，不要重新描述图像中已有的内容
2. **主体一致性**：首尾帧的主体外观描述必须完全一致
3. **镜头固定**：首尾帧使用统一的镜头描述
4. **动作逻辑闭环**：首帧末尾"动作起始态" + 尾帧开头"动作完成态"
5. **简单直接**：避免文学修辞和模糊比喻，专注于"看到了什么"
6. **@引用显式化**（Seedance）：必须写明每个上传文件的作用
7. **一个主行动原则**：每镜头只给一个核心动词 + 一个摄影机动作
8. **首帧作为概念记忆缓冲**：视频扩散模型自动存储首帧的视觉实体（UMD/USC/MIT FFGo 论文证实）

### 5.3 常见失败及修复

| 症状 | 原因 | 修复 |
|------|------|------|
| 人脸变化 | 不一致的参考使用 | 复用相同1-3张参考图；加negative: "no different hair color" |
| 软/模糊运动 | 一镜中行动过多 | 缩短到4-6s；简化行动；加参考图锚定主体 |
| 光照跳动 | 镜头间 prompt 词汇不一致 | 标准化2-3个光照描述词；使用首尾帧控制稳定 |
| 构图/摄影机不匹配 | 用模糊词汇如"cinematic" | 具体指定焦段、景别、方向 |
| 转场中幻觉物体 | 冲突的 prompt + 参考信息 | 将 prompt 精简到仅运动描述(1-3句) |
| 音频不匹配 | 过于具体的音频描述 | 限制音频 cue 为环境音+一个主题动机 |
| 尾帧扭曲变形 | 两张图差异过大 | 使用有主题/视觉关联的图片 |

---

## 6. AI 视频转场 Prompt 公式

### 6.1 通用公式

```
[主体] + [首帧状态] + [尾帧状态] + [转场动作/机制] + [运镜] + [光影] + [风格] + [约束] + [负面词]
```

### 6.2 中文公式

```
【主体描述】初始状态[首帧]，通过[转场动作/机制]转变为[尾帧]，[镜头运动]，[光线]，[风格]，[技术要求]，负向提示词：[负面描述]
```

### 6.3 参数化公式（用于 Prompt 工厂）

```
{
  "subject": "人物/产品/场景主体描述",
  "firstFrameState": "首帧的姿势/状态/环境",
  "lastFrameState": "尾帧的姿势/状态/环境",
  "transitionMechanism": "转场机制：{smoke|particle|fire|water|light|fabric|spin|flip|push|mirror|doorway|shatter|ink|cyber|explosion|rotation}",
  "cameraMovement": "镜头运动：{static|pushIn|pullOut|orbit|tracking|whipPan|tilt|dolly|handheld|crane}",
  "lighting": "光线：{cinematic|natural|neon|goldenHour|soft|dramatic|rim|volumetric}",
  "style": "风格：{photorealistic|cinematic|anime|inkWash|cyberpunk|fantasy|commercial|vintage}",
  "constraints": "约束：{duration|fps|resolution|seamless|smooth|noFlickering}",
  "negativePrompts": ["morphing", "distortion", "ghosting", "blur", "double exposure", "jump cut", "flickering"]
}
```

---

## 7. 50 条可直接使用的转场 Prompt

### 7.1 人物变身类（10 条）

**#1 转身变身**
- CN：人物原地转身，旋转过程中服装从日常装变为华丽礼服，转身完成后面向镜头展示新造型，镜头缓慢环绕，柔光，电影级画质，丝滑过渡无闪烁
- EN：Subject spins in place, clothing transforming from casual to elegant evening gown during rotation, faces camera in stunning new look after completing turn, slow orbiting camera, soft lighting, cinematic quality, smooth seamless transition, no flickering
- 模型：即梦/可灵 | 时长：3-5s | 负面：face distortion, morphing, double face, background warping

**#2 空翻变身**
- CN：人物做后空翻，翻转至头朝下时身体化为金色粒子云团，粒子旋转重组，落地时变为全新造型角色，背景从白天变为星空，慢动作，史诗感
- EN：Subject performs backflip, body dissolves into golden particle cloud at apex when upside down, particles spiral and reassemble, landing as transformed character, background shifts from day to starry night, slow motion, epic atmosphere
- 模型：可灵/Seedance | 时长：4-6s | 负面：awkward body position, broken limbs, floating mid-air, incomplete reassembly

**#3 衣摆遮挡变身**
- CN：人物将衣摆从左向右挥过身体，衣摆如扫描线滑过之处服装变为全新造型，背景同时变化，衣摆作为过渡媒介，流畅丝滑
- EN：Subject sweeps garment hem across body from left to right, everywhere the fabric passes clothing transforms into new look, background changes simultaneously, fabric serves as transition medium, smooth and seamless
- 模型：即梦/可灵 | 时长：3-5s | 负面：fabric floating independently, visible seam, incomplete transformation, face changing

**#4 甩头变身**
- CN：人物猛甩头发，发丝在空气中划出弧线，头发运动轨迹中妆容服装背景同时完成华丽变身，慢动作发丝细节清晰
- EN：Subject whips hair dramatically, hair traces arc through air, within motion trail makeup outfit and background simultaneously transform, slow motion, individual hair strands visible, cinematic
- 模型：即梦/海螺 | 时长：3-5s | 负面：face distortion, unnatural hair physics, hair clipping through face

**#5 抬手遮挡转场**
- CN：人物抬手遮挡镜头，手掌完全覆盖画面时场景从卧室变为未来城市天台，手掌放下后人物已站在新场景中，遮挡期间完成转场
- EN：Subject raises hand covering camera lens, when palm fully blocks frame scene transforms from bedroom to futuristic city rooftop, hand lowers revealing subject standing in new scene, transition occurs during block
- 模型：Seedance/可灵 | 时长：4-6s | 负面：hand transparent, scene bleeding through, jittery hand motion

**#6 水中变身**
- CN：人物站在雨中，身体从脚部开始液化变为透明水流，水滴向上漂浮环绕，整个人由流动的水构成保持人形轮廓，360度环绕镜头，蓝色冷光
- EN：Person stands in rain, body liquefying from feet into transparent flowing water, droplets floating upward swirling around, entire body composed of flowing water maintaining human silhouette, 360 orbit camera, cool blue lighting
- 模型：可灵/Seedance | 时长：5-8s | 负面：water looking like jelly, body parts disappearing, no human form remaining

**#7 像素溶解变身**
- CN：游戏角色站在虚拟与现实边界，身体从边缘开始像素化崩解，像素方块飘向新场景重新汇聚成人形，赛博朋克色调
- EN：Game character at boundary of virtual and real, body pixelating from edges, pixel blocks blowing into new scene reconverging into human form, cyberpunk color palette, digital glitch art style
- 模型：可灵/Runway | 时长：5-8s | 负面：pixels too large, not resolving into clear form, blurry reassembly

**#8 面具揭晓**
- CN：戴面具神秘人缓慢抬手取下面具，手下落带出流动光效轨迹，面具下展现完全不同身份的面容，慢镜头，戏剧性强聚光
- EN：Masked figure slowly removes mask, hand's downward motion trailing flowing light effects, completely different face revealed beneath, slow motion, dramatic strong spotlight, suspense film style
- 模型：即梦/Seedance | 时长：5-8s | 负面：face not matching, mask floating off, identity not clearly revealed

**#9 倒立变身**
- CN：角色做倒立，身体倒转时重力仿佛逆转，衣服头发向上飘，当脚越过最高点时整个场景上下颠倒，角色以全新造型呈现
- EN：Character performs handstand, gravity reversing as body inverts, clothes and hair floating upward, entire scene flipping upside down as feet pass highest point, character presented in new form, surreal lighting
- 模型：可灵/Seedance | 时长：4-6s | 负面：unstable gravity physics, broken body mechanics, scene not following rotation

**#10 影子独立**
- CN：人背对阳光站立，身后的影子突然有了独立意识，影子从地面剥离上升变成3D黑色实体，与原主人面对面后融合，强烈逆光，黑色电影风格
- EN：Person stands with sun behind, shadow suddenly gaining consciousness, peeling off ground rising into 3D dark entity, standing face to face with original then both merge, strong backlight, film noir style
- 模型：可灵/Runway | 时长：5-8s | 负面：shadow not separating cleanly, horror atmosphere, jump scare

### 7.2 空翻/转身动作类（8 条）

**#11 前空翻换装**
- CN：人物助跑后前空翻，空中翻转时被彩色能量包裹，旋转到最高点时服装外貌瞬间改变，完美落地时已是全新造型，跟拍镜头跟随翻转
- EN：Person runs up and forward flips, body enveloped in colorful energy midair, clothing and appearance instantly changing at flip apex, landing perfectly as new character, tracking camera following entire flip
- 模型：可灵/Seedance | 时长：3-5s | 负面：flip physics unrealistic, mid-air stutter, landing not clean

**#12 后空翻场景切换**
- CN：人物在城市街道后空翻，起跳时白天现代都市，空中翻转时环境像翻页一样切换，落地时已是赛博朋克夜晚城市
- EN：Person backflips on city street, jumping in daytime modern city, environment flipping like turning page during midair rotation, landing in nighttime cyberpunk city
- 模型：Seedance/可灵 | 时长：4-6s | 负面：environment changing before flip apex, background bleeding, location mismatch

**#13 360度旋转身份切换**
- CN：角色在镜头前快速360度旋转，面部特征像走马灯切换，半圈时呈现双重身份融合形态，完成旋转后呈现全新面貌
- EN：Character performs rapid 360 spin in front of camera, facial features switching like revolving lantern, dual-identity fused form at halfway, new appearance upon completing rotation
- 模型：即梦/可灵 | 时长：3-5s | 负面：face distortion during rotation, ghosting, face not resolving

**#14 侧手翻穿越平行世界**
- CN：角色做侧手翻，每次手掌触地时地面发出光波涟漪，第三次触地时直接翻越进另一个平行世界，画面完美切割新旧世界
- EN：Character cartwheels, ground emitting light ripples with each hand touch, flipping directly into parallel world on third hand touch, frame perfectly split between old and new worlds, dual-color lighting
- 模型：可灵/Seedance | 时长：5-8s | 负面：world transition not aligned with hand touch, both worlds bleeding

**#15 街舞风车变身**
- CN：舞者做托马斯全旋，双腿划出光轨，旋转加速形成光漩涡，漩涡最亮时身体弹出换上酷炫新造型
- EN：Dancer performs windmill, legs tracing light trails, rotation accelerating into light vortex, body popping out from brightest point in new cool look, low angle, street dance lighting
- 模型：可灵/Seedance | 时长：4-6s | 负面：breakdance physics wrong, light trails static, transition too blurry

**#16 鱼跃翻滚世界切换**
- CN：人物向前鱼跃翻滚，身体触地时地面裂开出现深渊，翻滚两圈后从深渊弹出新世界，角色以战斗姿态落地
- EN：Person dives forward rolling, ground cracking open into abyss as body rolls, new world bursting from abyss after two rolls, landing in battle stance, explosive debris, action movie style
- 模型：可灵/Runway | 时长：5-8s | 负面：ground breaking anturally, abyss looking fake, debris not interacting with character

**#17 蹦床弹跳变身**
- CN：人物在蹦床上弹跳，穿日常服装跳起，空中上升到最高点时身体膨胀变形，下坠时已变成宇航员，周围变成太空站
- EN：Person bounces on trampoline in everyday clothes, body inflating at apex, descending already transformed into astronaut, surroundings changed to space station interior, slow motion
- 模型：可灵/Runway | 时长：5-8s | 负面：body inflation unnatural, space station appearing too abruptly, costume not fully formed

**#18 跳板跳水穿越**
- CN：人物从跳板弹跳入水，入水瞬间水面如镜面破碎，水下不是泳池而是深海奇观，角色变成美人鱼摆动尾鳍游远
- EN：Person dives from springboard, water surface shattering like mirror upon entry, beneath is not pool but deep sea wonder, character transformed into mermaid swimming away with tail fin
- 模型：Seedance/可灵 | 时长：5-8s | 负面：water entry physics wrong, underwater scene appearing before entry, tail transformation unnatural

### 7.3 场景穿越类（8 条）

**#19 门框穿越**
- CN：人物走向门口，跨过门槛的瞬间门外场景从普通走廊变为热带海滩，人物继续向前走入海滩，门框保持不动
- EN：Subject walks toward doorway, moment they step across threshold scene beyond transforms from ordinary hallway to tropical beach, continues walking into beach, doorframe remains still
- 模型：Seedance/可灵/即梦 | 时长：5-8s | 负面：doorframe warping, teleportation instead of walking, both scenes bleeding

**#20 镜面穿越**
- CN：人物面对镜子，伸出手指触碰镜面，镜面如水面泛起涟漪，手指穿透镜面整个人跟随进入镜中梦幻仙境
- EN：Subject faces mirror, extends finger touching glass which ripples like water, finger penetrates through, whole body follows entering mirror world, dreamlike fairy realm, water ripple propagation
- 模型：Seedance/可灵 | 时长：5-8s | 负面：mirror cracking, horror atmosphere, subject reflection remaining

**#21 书籍穿越**
- CN：人物在读书，镜头推向书页，一页纸翻起遮挡画面，纸面显示新故事场景，镜头穿过书页进入故事世界，画面从平面变立体
- EN：Person reads book, camera pushes into pages, page flipping up covering frame displaying new story scene, camera passing through page entering story world, image transforming from flat to dimensional
- 模型：即梦/Seedance | 时长：5-8s | 负面：page tear, transition too abrupt, world not fully formed

**#22 水面突破**
- CN：人物从水下向上游，突破水面的瞬间从水下世界跃入阳光灿烂的热带海滩世界，水滴在空中形成慢动作飞溅帘幕
- EN：Person swims upward from underwater, breaking through water surface transitioning from blue underwater to sun-drenched tropical beach, water droplets forming slow-motion splash curtain
- 模型：可灵/Luma | 时长：4-6s | 负面：water surface not breaking naturally, transition point unclear

**#23 地铁隧道穿越**
- CN：人物在地铁车厢内，窗外隧道黑暗飞驰，每次灯光闪烁窗外景色悄悄改变：地下→海底→太空，车厢开门时已是异世界
- EN：Person in subway car, dark tunnel rushing past outside, scenery changing with each light flicker: underground→underwater→space, doors opening to alien world
- 模型：Seedance/可灵 | 时长：6-10s | 负面：flickering not driving transition, scenery changes too fast, end world incomplete

**#24 电梯楼层穿越**
- CN：人物进入老式电梯，电梯运行中楼层指示灯跳动，每次楼层变化电梯内饰都发生时代变化，从复古到未来感
- EN：Person enters old elevator, floor indicator clicking through, interior decoration changing era with each floor, from vintage to futuristic design, doors opening to another time period
- 模型：即梦/Seedance | 时长：5-8s | 负面：elevator interior not changing smoothly, time periods inconsistent, door opening to wrong era

**#25 云端坠落穿越**
- CN：人物在城市街道掉进突然出现的黑洞，下坠过程中穿过不同异世界碎片（中世纪、赛博城市、深海），最终落地月球表面，第一人称视角
- EN：Person falls into suddenly appearing black hole on city street, passing through alien world fragments during fall (medieval, cyberpunk, deep sea), finally landing on lunar surface, first-person POV
- 模型：Seedance/可灵 | 时长：8-12s | 负面：worlds not distinct, fall physics unrealistic, each world passing too quickly

**#26 昼夜延时转场**
- CN：人物站在天台固定位置，周围城市从天光到日落黄昏到华灯初上，云层飞速流动车流拉成光带，人物始终保持清晰不动
- EN：Person at fixed position on rooftop, surrounding city accelerating from daylight to sunset dusk to night, clouds racing, traffic streaking into light ribbons, person remains sharp and still
- 模型：可灵/Seedance | 时长：5-8s | 负面：time transition too abrupt, person blurring, lighting changes unnatural

### 7.4 产品广告类（8 条）

**#27 香水悬浮转场**
- CN：香水瓶在纯黑背景中悬浮360度旋转，光线扫过玻璃切面产生钻石闪光，瓶身旋转到某角度时液体爆裂出花瓣粒子变为花园花朵绽放
- EN：Perfume bottle floating in black background, slowly rotating 360°, light sweeping across glass facets creating diamond sparkles, liquid bursting into petal particles at certain angle becoming blooming garden flowers, macro lens
- 模型：Seedance/可灵 | 时长：5-8s | 负面：product shape changing, glass looking plastic, flower transition too abrupt

**#28 球鞋坠落登场**
- CN：球鞋从高空自由落体穿过云层，下落过程中周围闪现运动场景（篮球场、跑道、街头），完美落地在舞台聚光灯下
- EN：Sneakers freefalling from high altitude through clouds, sports scenes flashing around during fall (court, track, street), landing perfectly under stage spotlight, vertical tracking shot
- 模型：可灵/Seedance | 时长：5-8s | 负面：shoe shape distorting, scenes appearing too fast, landing not clean

**#29 手机屏幕穿越**
- CN：智能手机在动态光线中旋转展示，每转到一个角度屏幕亮起展示不同 App 场景，镜头推进穿过屏幕边框进入应用场景再拉回
- EN：Smartphone rotating in dynamic lighting, screen displaying different app animations at each angle, camera pushing through bezel into app scene then pulling back, continuous seamless transition
- 模型：Seedance/可灵 | 时长：5-8s | 负面：screen not seamless, bezel breaking, app scene not fully formed

**#30 手表工艺进化**
- CN：奢华手表特写，秒针每次滴答带动微小环境变化，指针走满一圈表盘溶解为金属液体重新凝固为新一代表款，极致微距
- EN：Luxury watch extreme close-up, each tick of second hand triggering tiny environmental change, dial dissolving into liquid metal after full rotation resolidifying into next gen model, extreme macro
- 模型：可灵/Seedance | 时长：5-8s | 负面：watch details blurring, liquid metal looking fake, new model unclear

**#31 跑车变身**
- CN：跑车在隧道中加速，引擎转速到红线瞬间车身炸裂为光点，光点重组为在海岸公路上的敞篷版跑车，低角度跟拍
- EN：Sports car accelerating in tunnel, body exploding into light points at redline moment, light points reassembling into convertible version on coastal highway, low angle tracking, cinematic
- 模型：Seedance/可灵 | 时长：5-8s | 负面：car shape changing too much, particles not reassembling cleanly, new scene appearing before transformation

**#32 饮料飞溅变身**
- CN：饮料罐打开液体喷涌形成慢动作流动雕塑，液体在半空变换颜色形态（水果→冰块→产品全身像），高速摄影
- EN：Beverage can opened liquid gushing into slow-motion flowing sculpture, liquid transforming color and shape midair (fruit→ice→product portrait), high-speed photography, crystal clear droplets
- 模型：可灵/Seedance | 时长：4-6s | 负面：liquid physics wrong, transformation stages unclear, final form unresolved

**#33 口红涂抹变装**
- CN：口红缓慢旋转拧出，膏体划过表面立刻变为鲜艳红唇特写，不同涂抹方向呈现不同色号，所有变化连贯成一个流畅动作
- EN：Lipstick slowly twisting to reveal bullet, surface it passes over immediately becoming vivid red lip close-ups, different swipe directions showing different shades, all changes connecting into one fluid motion
- 模型：即梦/可灵 | 时长：4-6s | 负面：lips not natural, color transition too abrupt, lipstick shape distorting

**#34 耳机声波可视化**
- CN：耳机戴上瞬间环境从安静房间变为可见声波流动的抽象空间，不同音乐风格声波在不同颜色形态间切换，最终回到产品静谧展示
- EN：Moment headphones are put on environment transforms from quiet room to abstract space with visible sound wave flows, waves switching between colors and forms per music genre, returning to serene product display
- 模型：Seedance/可灵 | 时长：5-8s | 负面：waves not synced, transition between music styles too abrupt, return to product unnatural

### 7.5 国风水墨类（5 条）

**#35 水墨山水晕染**
- CN：白色生宣纸上墨滴落晕开，墨迹自然扩散形成远山轮廓，墨色浓淡干湿变化产生层峦叠嶂，飞白笔触勾勒流云飞瀑，画面从抽象墨迹演变为壮丽山水画
- EN：On white raw rice paper, ink droplet falling and spreading, naturally diffusing into distant mountain contours, variations in ink density creating layered peaks, flying-white strokes outlining clouds and waterfalls, evolving from abstract marks into magnificent landscape painting
- 模型：即梦/Seedance | 时长：6-10s | 负面：digital look, uniform ink spread, loss of ink aesthetic

**#36 墨竹风动**
- CN：几笔浓墨画竹竿淡墨侧锋扫竹叶，墨竹在风中摇曳，竹叶墨色随摆动由浓转淡，一片竹叶飘落旋转落在朱红印章上
- EN：Dark ink strokes forming bamboo stalks, light ink side-brush sweeping leaves, ink bamboo swaying in breeze, leaf ink transitioning from dark to light, single leaf drifting spinning onto vermillion seal stamp
- 模型：即梦/Seedance | 时长：5-8s | 负面：bamboo not swaying naturally, ink not behaving like ink, too photographic

**#37 水墨金鱼游动**
- CN：一笔淡墨勾勒鱼身浓墨点睛，水墨金鱼在纸上游动，鱼尾飘逸如裙摆，鱼身颜色从纯墨色渐变到金红色，墨画注入了生命色彩
- EN：Single light ink stroke outlining fish body, dark ink dotting eye, ink goldfish coming alive swimming on paper, tail flowing like dress hem, body transitioning from pure ink black to golden red, ink painting infused with living color
- 模型：即梦/Seedance | 时长：5-8s | 负面：3D looking fish, ink not spreading naturally, color transition abrupt

**#38 墨梅绽放**
- CN：苍劲梅枝浓墨写就，枝头点缀几朵红色花苞逐一绽放，花瓣展开时由工笔写实过渡到写意渲染，背景淡墨皴法山石，飘落花瓣留水痕
- EN：Gnarled plum branch written in thick ink, red buds dotting branches blooming one by one, petals unfolding transitioning from meticulous realism to expressive wash, faint rock texture strokes in background, falling petals leaving water marks
- 模型：即梦/Seedance | 时长：6-10s | 负面：flowers not blooming sequentially, plum branch static, western flower style

**#39 书法变景**
- CN：毛笔在宣纸上书写草书笔画连绵如行云流水，每个字写完墨迹从二维长出三维形态，书法线条变成真实山川河流，落款变立体亭台楼阁
- EN：Calligraphy brush writing cursive on rice paper, strokes flowing continuously, each completed character's ink growing 3D forms from 2D surface, lines becoming real mountains and rivers, signature seal becoming 3D pavilions
- 模型：即梦/Seedance | 时长：8-12s | 负面：characters not transforming into actual landscapes, 2D remaining flat, 3D looking CGI

### 7.6 赛博科幻类（5 条）

**#40 全息启动**
- CN：损坏机器人躺在废墟中，蓝色扫描光线从头到脚逐行扫描，受损部件被数字全息投影替代，站立时周围废墟全息重建为繁华未来城市
- EN：Damaged robot lying in ruins, blue scanning beam sweeping line by line head to toe, damaged parts replaced by holographic projected new components, surrounding ruins holographically rebuilding into bustling futuristic city as robot stands
- 模型：可灵/Runway | 时长：5-8s | 负面：scan beam not defining transformation, hologram looking flat, city not fully forming

**#41 故障身份切换**
- CN：人物在霓虹街道上出现数码故障效果，画面横向撕裂像素块偏移，故障间隙闪现另一人形象，最终完全破碎重组为不同赛博格角色
- EN：Person on neon street displaying digital glitch effects, frame tearing horizontally and pixel blocks shifting, another person flashing in glitch gaps, finally shattering and reassembling into different cyborg character, magenta cyan glitch colors
- 模型：可灵/Runway | 时长：3-5s | 负面：glitch not obscuring transition properly, old character visible after glitch, too chaotic

**#42 纳米组装**
- CN：空展示台出现银色纳米粒子群如蜂群飞舞汇聚，逐层构建未来科技武器（骨架→外壳→细节），最后能量核心激活发出幽蓝光芒
- EN：Empty platform, silver nanoparticle swarms appearing, particles swarming like bees converging, layer by layer building futuristic tech weapon (skeleton→shell→details), finally energy core activating emitting deep blue glow
- 模型：Seedance/可灵 | 时长：5-8s | 负面：particles not assembling cleanly, weapon shape unclear, energy core activation not dramatic

**#43 数据雨传送门**
- CN：墙面绿色矩阵代码流旋转形成漩涡入口，人物从数据漩涡中走出，身上虚拟数据逐渐变成真实衣料皮肤，脚下留下发光代码足迹
- EN：Green Matrix code streaming down wall rotating forming vortex portal, character walking out from data vortex, virtual data on body gradually becoming real fabric and skin, leaving glowing code footprints
- 模型：Runway/Seedance | 时长：5-8s | 负面：code not forming portal shape, character appearing too abruptly, data-to-real transition unnatural

**#44 机甲变身**
- CN：士兵在战场上空投舱落下机械装甲部件，每部件自动飞向身体精准对接（腿甲→胸甲→臂甲→头盔HUD亮红眼），尘土飞扬
- EN：Soldier on battlefield, mechanical armor parts falling in drop pods, each component autonomously flying toward body for precise docking (leg→chest→arms→helmet HUD red eyes), dust flying, metal collision visuals
- 模型：可灵/Seedance | 时长：5-8s | 负面：armor parts not docking cleanly, assembly order wrong, soldier not wearing armor naturally

### 7.7 烟雾/粒子/火焰/水波类（6 条）

**#45 烟雾轮廓显形**
- CN：浓厚白烟充满画面缓缓翻涌散开，中央出现人形轮廓逐渐清晰，烟雾完全散去时完整人物站立在原位，戏剧性顶光穿过残烟
- EN：Thick white smoke filling frame slowly churning and dispersing, human silhouette appearing in center gradually clarifying, complete figure standing in place when smoke fully dissipates, dramatic top light piercing residual smoke
- 模型：可灵/Runway/Luma | 时长：5-8s | 负面：flat 2D smoke, smoke clearing too fast, old scene visible through smoke

**#46 粒子蜂群重组**
- CN：无数发光金色粒子在空中无序飘浮开始有序旋转汇聚，先形成旋转球体再拉长为人形骨架，粒子密集附着形成肌肉皮肤，光爆诞生金色战士
- EN：Countless glowing golden particles floating chaotically beginning to rotate and converge orderly, first forming rotating sphere then elongating into humanoid skeleton, particles densely attaching forming muscle and skin, light burst birthing golden warrior
- 模型：可灵/Seedance | 时长：5-8s | 负面：particles too few, not resolving into clear form, reassembly looking random

**#47 火焰涅槃重生**
- CN：旧照片被点燃，火焰从边缘向内燃烧吞噬画面，火焰中升起新图像如凤凰涅槃，旧照灰烬飞舞重组为新照片，火焰从橙红过渡到蓝焰
- EN：Old photograph being set on fire, flames burning inward from edges consuming image, new imagery rising from within flames like phoenix reborn, old photo's ashes dancing and reassembling into new photograph, flames transitioning from orange-red to blue
- 模型：可灵/Runway | 时长：5-8s | 负面：cartoon fire, 2D fire overlay, image not burning naturally, ash not forming new image

**#48 水波涟漪洗画**
- CN：清澈水面平静如镜，水滴落入打破平静，涟漪向外扩散时水下画面逐渐变化，一个场景如水彩被波纹冲洗成另一个场景
- EN：Crystal clear water surface calm as mirror, droplet falling in breaking stillness, image beneath transforming as ripples spread outward, one scene being washed into another like watercolor by ripples
- 模型：可灵/Luma | 时长：4-6s | 负面：turbulent water, splash instead of droplet, ripples not covering full frame, scene change independent of ripples

**#49 流沙风塑**
- CN：沙雕人站在沙漠中，风吹过时雕塑从顶部分解为流沙，流沙顺风飘散在空中勾勒出新形态奔腾骏马，冲出沙幕变为真实动物
- EN：Sand sculpture of person in desert, sculpture decomposing into flowing sand from top as wind blows, flowing sand drifting outlining galloping horse in air, bursting out through sand curtain becoming real animal
- 模型：可灵/Seedance | 时长：5-8s | 负面：sand looking like smoke, horse not forming clearly, transition from sand to real not clean

**#50 闪电白曝切换**
- CN：黑暗暴风雨场景，闪电劈中地面人物剪影，击中瞬间画面曝光纯白，白光消退时同一位置出现完全不同人物和天气（暴风雨→星夜，凡人→魔法师）
- EN：Dark thunderstorm scene, lightning bolt striking character silhouette on ground, frame overexposing to pure white at strike moment, as white recedes completely different character and weather appear (storm→starry night, mortal→wizard)
- 模型：所有模型 | 时长：3-5s | 负面：gradual fade instead of flash, dark frames between transition, old scene visible during white

---

## 8. 产品定位

### 产品名称
**AI 视频转场工作台 (AI Video Transition Studio)**

### 一句话定位
面向短视频创作者的「首尾帧 AI 转场批量生成工作台」——上传首尾帧 → 选模板 → 一键批量生成 → 对比挑选 → 下载/加入时间线。

### 目标用户

| 用户画像 | 使用场景 | 核心诉求 |
|---------|---------|---------|
| 抖音 AI 视频创作者 | 批量生成变身/穿越转场视频 | 快速出片、多版本对比 |
| 小红书 AI 视频博主 | 生成唯美转场内容 | 高审美、多模板选择 |
| AI 漫剧创作者 | 批量生成多镜头过渡 | 一致性、批量能力 |
| 电商广告设计师 | 批量产品展示视频 | 商业质感、多光照角度 |
| 短视频代运营 | 批量给客户出样片 | 高效、可复用模板 |
| AI 提示词玩家 | 系统化管理 prompt | 版本管理、分享社区 |

### 竞品分析

| 竞品 | 类型 | 优势 | 劣势 |
|------|------|------|------|
| 可灵 AI | 生成工具 | 首尾帧最强 | 一个一个生成，无批量，无时间线 |
| 即梦 AI | 生成工具 | 免费/中文/图生视频 | 无批量，无项目管理 |
| 海螺 AI | 生成工具 | 首尾帧优秀 | 无批量，无工作台概念 |
| Runway | 生成+编辑 | 专业级质量 | 贵、首尾帧功能被移除 |
| Seedance 2.0 | API 服务 | 最强多模态 | 只有 API，无前端 |
| CapCut/剪映 | 编辑工具 | 完整编辑能力 | 无 AI 批量生成 |
| Remotion | 程序化视频 | React 写视频 | 技术门槛高 |

**核心差异化**：我们是唯一一个将「AI 多模型批量生成 + 转场模板 + 结果对比 + 简单时间线」整合在一起的工作台。

---

## 9. MVP 功能设计

### MVP 范围定义（2-3 周）

**核心假设**：创作者需要批量生成 AI 转场视频并对比挑选结果。

**MVP 必须包含**：
1. ✅ 项目中心（创建/管理项目）
2. ✅ 首帧/尾帧上传（支持拖拽、URL、从素材库选择）
3. ✅ 转场模板库（先内置 8 个 MVP 模板）
4. ✅ Prompt 工厂（模板参数化 + 预览）
5. ✅ 多模型配置（Mock Provider → 展示完整流程）
6. ✅ 批量生成任务（一次提交多个模型+模板组合）
7. ✅ 结果墙（画廊式展示、对比查看）
8. ✅ 简单时间线（排列多个转场片段、预览拼接效果）
9. ✅ 视频下载

**MVP 不包含**：
- ❌ AI 质量评估（v1.5）
- ❌ 重抽/变体生成（v1.5）
- ❌ Prompt 收藏库（v1.5）
- ❌ 模板市场（v2.0）
- ❌ 成本统计（v1.5）
- ❌ 真实 AI 模型接入（v1.5，MVP 用 Mock）

### MVP 核心流程

```
用户创建项目 → 上传首帧A + 尾帧B → 选择转场模板 
→ Prompt 自动生成（可编辑）→ 选择模型 → 提交生成任务
→ 等待（Mock 返回示例视频）→ 结果墙查看 → 对比挑选 
→ 加入时间线 → 导出/下载
```

---

## 10. 页面和交互设计

### 10.1 信息架构（IA）

```
AI 视频转场工作台
├── 仪表盘 (/)
│   ├── 最近项目
│   ├── 快速开始
│   └── 使用统计
├── 项目中心 (/projects)
│   ├── 项目列表
│   ├── 新建项目
│   └── 项目详情
│       ├── 素材管理
│       ├── 转场生成
│       ├── 结果墙
│       └── 时间线
├── 模板库 (/templates)
│   ├── 模板浏览
│   ├── 模板详情
│   └── 自定义模板
├── 素材库 (/assets)
│   ├── 上传素材
│   ├── 素材浏览
│   └── 素材分类
└── 设置 (/settings)
    ├── 模型配置
    ├── API 密钥
    └── 偏好设置
```

### 10.2 核心页面线框图描述

**项目详情页（核心工作区）**：

```
┌─────────────────────────────────────────────────────┐
│  ← 返回    项目名称 ▼     [生成] [导出] [设置]      │
├──────────┬──────────────────┬───────────────────────┤
│ 素材面板  │   预览区         │   结果墙              │
│          │                  │                       │
│ [首帧A]  │   [视频预览]     │  [结果1] [结果2]     │
│ [尾帧B]  │                  │  [结果3] [结果4]     │
│          │   ▶ 播放        │  [结果5] [结果6]     │
│ 模板选择  │                  │                       │
│ ☐ 转身   │                  │  选中结果:            │
│ ☐ 空翻   │                  │  [加入时间线]         │
│ ☐ 烟雾   │                  │  [下载] [对比]       │
│ ☐ ...    │                  │                       │
│          │                  │                       │
│ Prompt:  │                  │                       │
│ [编辑框] │                  │                       │
│          │                  │                       │
│ 模型:    │                  │                       │
│ [可灵▼]  │                  │                       │
│ [即梦▼]  │                  │                       │
│          │                  │                       │
│ [生成]   │                  │                       │
├──────────┴──────────────────┴───────────────────────┤
│  时间线  ═══════════════════════════════════════    │
│  [片段A] [转场1] [片段B] [转场2] [片段C]           │
│  ▓▓▓▓▓▓░░░░░░░░▓▓▓▓▓▓░░░░░░░░▓▓▓▓▓▓              │
└─────────────────────────────────────────────────────┘
```

### 10.3 用户流程

**主流程**：
```
1. 仪表盘 → 点击"新建项目"
2. 项目创建 → 进入项目详情页
3. 上传首帧A（拖拽或选择文件）
4. 上传尾帧B（拖拽或选择文件）
5. 浏览转场模板库 → 选择一个模板
6. 查看自动填充的 Prompt → 编辑调整
7. 选择目标模型（可多选）
8. 点击"生成"
9. 任务卡片显示进度 → 完成后通知
10. 结果墙显示生成结果 → 鼠标悬停播放预览
11. 点击结果 → 大图预览 + 播放
12. 满意的结果 → 点击"加入时间线"
13. 重复 5-12 生成更多结果
14. 时间线查看拼接效果 → 导出
```

---

## 11. 技术架构

### 11.1 推荐架构：Next.js API Route（非 FastAPI）

**为什么不选 FastAPI**：
- 增加前后端分离的复杂度（CORS、独立部署、双仓库或 monorepo）
- Next.js API Route 在 MVP 阶段完全够用
- 前后端 TypeScript 类型共享（Prisma 类型直接 import）
- Vercel 一键部署
- shadcn/ui + Tailwind 开箱即用

**推荐架构图**：

```
┌─────────────────────────────────────────────────────┐
│                    前端 (Next.js)                     │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ 页面路由   │ │ 组件库   │ │ Remotion Player    │ │
│  │ /app      │ │ shadcn   │ │ (后续集成)          │ │
│  └───────────┘ └──────────┘ └────────────────────┘ │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ Zustand   │ │ React    │ │ Tailwind           │ │
│  │ 状态管理   │ │ Query    │ │ 样式               │ │
│  └───────────┘ └──────────┘ └────────────────────┘ │
├─────────────────────────────────────────────────────┤
│                Next.js API Route (后端)              │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ API 路由   │ │ 中间件    │ │ 服务层             │ │
│  │ CRUD      │ │ Auth     │ │ PromptService      │ │
│  │ Upload    │ │ Logging  │ │ TaskService        │ │
│  │ Export    │ │          │ │ ModelAdapter       │ │
│  └───────────┘ └──────────┘ └────────────────────┘ │
├─────────────────────────────────────────────────────┤
│                    数据层                            │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ PostgreSQL│ │ Redis    │ │ 对象存储 (本地/S3)  │ │
│  │ + Prisma  │ │ + BullMQ │ │                    │ │
│  └───────────┘ └──────────┘ └────────────────────┘ │
├─────────────────────────────────────────────────────┤
│                    AI 模型层                         │
│  ┌───────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ Mock      │ │ Seedance │ │ Kling/Jimeng       │ │
│  │ Provider  │ │ 2.0 API  │ │ /Wanx/Runway       │ │
│  └───────────┘ └──────────┘ └────────────────────┘ │
│  ┌────────────────────────────────────────────────┐ │
│  │         FFmpeg (导出/拼接)                      │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### 11.2 技术选型理由

| 技术 | 选型理由 |
|------|---------|
| **Next.js App Router** | React Server Components, 文件路由, API Route |
| **TypeScript** | 类型安全, Prisma 类型共享 |
| **Tailwind CSS** | 原子化 CSS, 与 shadcn/ui 完美配合 |
| **shadcn/ui** | 高质量 React 组件, 可定制, 复制即用 |
| **Zustand** | 轻量状态管理, 比 Redux 简洁, 支持中间件 |
| **React Query (TanStack Query)** | 服务端状态管理, 缓存, 自动 refetch |
| **Prisma** | 类型安全 ORM, 迁移管理, 与 Next.js 配合好 |
| **PostgreSQL** | 关系型数据, JSON 支持, 成熟稳定 |
| **Redis + BullMQ** | 任务队列, 异步 AI 生成, 重试机制 |
| **FFmpeg** | 视频拼接/转码/导出, 本地或 WASM |
| **Remotion Player** | React 视频预览, 时间线组件（后续集成） |

---

## 12. 数据库设计

### 12.1 核心表结构

```sql
-- 用户表 (后续扩展, MVP 用简单的本地用户)
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE,
  avatar_url    TEXT,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 项目表
CREATE TABLE projects (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id),
  name          TEXT NOT NULL,
  description   TEXT,
  aspect_ratio  TEXT DEFAULT '9:16',  -- 9:16, 16:9, 1:1
  status        TEXT DEFAULT 'draft', -- draft, active, archived
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 素材表
CREATE TABLE assets (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(id),
  type          TEXT NOT NULL,  -- image, video, audio
  role          TEXT,           -- first_frame, last_frame, reference, source
  filename      TEXT NOT NULL,
  original_name TEXT,
  mime_type     TEXT,
  size_bytes    BIGINT,
  width         INTEGER,
  height        INTEGER,
  storage_path  TEXT NOT NULL,  -- 本地路径或 S3 key
  thumbnail_path TEXT,
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMP DEFAULT NOW()
);

-- 转场模板表
CREATE TABLE transition_templates (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  description   TEXT,
  category      TEXT,  -- character, action, scene, product, ink, cyberpunk, effect
  thumbnail_url TEXT,
  difficulty    TEXT DEFAULT 'beginner',  -- beginner, intermediate, advanced
  duration_ms   INTEGER DEFAULT 5000,
  is_builtin    BOOLEAN DEFAULT true,
  is_public     BOOLEAN DEFAULT false,
  created_by    UUID REFERENCES users(id),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Prompt 模板表
CREATE TABLE prompt_templates (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id   UUID REFERENCES transition_templates(id) ON DELETE CASCADE,
  model_id      TEXT NOT NULL,  -- 'mock', 'seedance', 'kling', 'jimeng', 'wanx', 'runway', etc.
  lang          TEXT DEFAULT 'zh',  -- zh, en
  template_text TEXT NOT NULL,  -- 参数化模板: "{{subject}} 做 {{action}}..."
  parameters    JSONB DEFAULT '[]',  -- [{name, type, default, description}]
  negative_prompt TEXT,
  version       INTEGER DEFAULT 1,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 生成任务表
CREATE TABLE generation_tasks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(id),
  
  -- 关联素材
  first_frame_asset_id  UUID REFERENCES assets(id),
  last_frame_asset_id   UUID REFERENCES assets(id),
  
  -- 关联模板和 Prompt
  template_id   UUID REFERENCES transition_templates(id),
  prompt_template_id UUID REFERENCES prompt_templates(id),
  prompt_text   TEXT NOT NULL,        -- 实际使用的 prompt（参数已填充）
  negative_prompt TEXT,
  
  -- 模型和参数
  model_id      TEXT NOT NULL,        -- 目标模型
  model_params  JSONB DEFAULT '{}',   -- {duration, resolution, aspect_ratio, motion_strength, seed, ...}
  
  -- 任务状态
  status        TEXT DEFAULT 'pending', -- pending, queued, processing, completed, failed, cancelled
  priority      INTEGER DEFAULT 0,
  retry_count   INTEGER DEFAULT 0,
  max_retries   INTEGER DEFAULT 3,
  
  -- 外部任务 ID
  external_task_id TEXT,              -- AI 模型 API 返回的 task ID
  
  -- 结果
  result_video_path TEXT,
  result_thumbnail_path TEXT,
  result_metadata JSONB DEFAULT '{}', -- {duration_ms, resolution, file_size, model_response}
  
  -- 错误
  error_message TEXT,
  error_code    TEXT,
  
  -- 时间戳
  queued_at     TIMESTAMP,
  started_at    TIMESTAMP,
  completed_at  TIMESTAMP,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- 时间线条目表
CREATE TABLE timeline_entries (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID REFERENCES projects(id) ON DELETE CASCADE,
  task_id       UUID REFERENCES generation_tasks(id),
  asset_id      UUID REFERENCES assets(id),
  type          TEXT NOT NULL,  -- 'source_asset' (原始素材), 'transition' (转场结果)
  track_index   INTEGER DEFAULT 0,
  start_frame   INTEGER NOT NULL,  -- 在时间线中的起始帧
  end_frame     INTEGER NOT NULL,  -- 在时间线中的结束帧
  source_start  REAL,              -- 如果是裁剪, 源素材起始秒数
  source_end    REAL,              -- 如果是裁剪, 源素材结束秒数
  order_index   INTEGER DEFAULT 0,
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMP DEFAULT NOW()
);

-- 模型配置表
CREATE TABLE model_configs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id),
  model_id      TEXT NOT NULL,
  api_key       TEXT,               -- 加密存储
  api_endpoint  TEXT,
  is_enabled    BOOLEAN DEFAULT true,
  config        JSONB DEFAULT '{}',
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, model_id)
);

-- 成本记录表 (v1.5)
CREATE TABLE cost_records (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id       UUID REFERENCES generation_tasks(id),
  user_id       UUID REFERENCES users(id),
  model_id      TEXT NOT NULL,
  cost_cents    INTEGER NOT NULL,
  currency      TEXT DEFAULT 'CNY',
  duration_ms   INTEGER,
  resolution    TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

### 12.2 Prisma Schema (简化版)

```prisma
model Project {
  id          String   @id @default(uuid())
  userId      String?
  name        String
  description String?
  aspectRatio String   @default("9:16")
  status      String   @default("draft")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  assets          Asset[]
  generationTasks GenerationTask[]
  timelineEntries TimelineEntry[]
}

model Asset {
  id           String   @id @default(uuid())
  projectId    String
  project      Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  type         String   // image, video, audio
  role         String?  // first_frame, last_frame, reference
  filename     String
  originalName String?
  mimeType     String?
  sizeBytes    BigInt?
  width        Int?
  height       Int?
  storagePath  String
  thumbnailPath String?
  metadata     Json     @default("{}")
  createdAt    DateTime @default(now())
}

model TransitionTemplate {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  category    String?
  thumbnailUrl String?
  difficulty  String   @default("beginner")
  durationMs  Int      @default(5000)
  isBuiltin   Boolean  @default(true)
  isPublic    Boolean  @default(false)
  createdBy   String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  promptTemplates PromptTemplate[]
}

model PromptTemplate {
  id           String   @id @default(uuid())
  templateId   String
  template     TransitionTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)
  modelId      String   // mock, seedance, kling, jimeng, etc.
  lang         String   @default("zh")
  templateText String
  parameters   Json     @default("[]")
  negativePrompt String?
  version      Int      @default(1)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model GenerationTask {
  id              String   @id @default(uuid())
  projectId       String
  project         Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  userId          String?
  
  firstFrameAssetId  String?
  firstFrameAsset    Asset?  @relation("FirstFrame", fields: [firstFrameAssetId], references: [id])
  lastFrameAssetId   String?
  lastFrameAsset     Asset?  @relation("LastFrame", fields: [lastFrameAssetId], references: [id])
  
  templateId      String?
  template        TransitionTemplate? @relation(fields: [templateId], references: [id])
  promptTemplateId String?
  promptTemplate  PromptTemplate? @relation(fields: [promptTemplateId], references: [id])
  promptText      String
  negativePrompt  String?
  
  modelId         String
  modelParams     Json     @default("{}")
  
  status          String   @default("pending")
  priority        Int      @default(0)
  retryCount      Int      @default(0)
  maxRetries      Int      @default(3)
  
  externalTaskId  String?
  
  resultVideoPath     String?
  resultThumbnailPath String?
  resultMetadata      Json     @default("{}")
  
  errorMessage    String?
  errorCode       String?
  
  queuedAt        DateTime?
  startedAt       DateTime?
  completedAt     DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model TimelineEntry {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  taskId      String?
  task        GenerationTask? @relation(fields: [taskId], references: [id])
  assetId     String?
  asset       Asset?   @relation(fields: [assetId], references: [id])
  type        String   // source_asset, transition
  trackIndex  Int      @default(0)
  startFrame  Int
  endFrame    Int
  sourceStart Float?
  sourceEnd   Float?
  orderIndex  Int      @default(0)
  metadata    Json     @default("{}")
  createdAt   DateTime @default(now())
}
```

---

## 13. API 设计

### 13.1 RESTful API 端点

```
# 项目
GET    /api/projects                    # 项目列表
POST   /api/projects                    # 创建项目
GET    /api/projects/:id                # 项目详情
PATCH  /api/projects/:id                # 更新项目
DELETE /api/projects/:id                # 删除项目

# 素材
GET    /api/projects/:id/assets         # 项目素材列表
POST   /api/projects/:id/assets         # 上传素材
GET    /api/assets/:id                  # 素材详情
DELETE /api/assets/:id                  # 删除素材

# 转场模板
GET    /api/templates                   # 模板列表（支持 ?category=&difficulty=）
GET    /api/templates/:id               # 模板详情（含 prompt 模板）

# Prompt
POST   /api/prompts/generate            # 根据模板+参数生成 prompt
POST   /api/prompts/preview             # 预览填充后的 prompt

# 生成任务
POST   /api/tasks                       # 创建生成任务（批量）
GET    /api/tasks                       # 任务列表（支持 ?projectId=&status=）
GET    /api/tasks/:id                   # 任务详情
POST   /api/tasks/:id/retry             # 重试失败任务
POST   /api/tasks/:id/cancel            # 取消任务
GET    /api/tasks/:id/status            # 轮询任务状态（SSE）

# 时间线
GET    /api/projects/:id/timeline       # 获取时间线
POST   /api/projects/:id/timeline       # 添加时间线条目
PATCH  /api/projects/:id/timeline/:entryId  # 更新条目
DELETE /api/projects/:id/timeline/:entryId  # 删除条目
PUT    /api/projects/:id/timeline/reorder   # 重新排序

# 导出
POST   /api/projects/:id/export         # 导出项目为视频
GET    /api/exports/:id/status          # 导出进度
GET    /api/exports/:id/download        # 下载导出视频

# 模型配置
GET    /api/models                      # 已配置模型列表
POST   /api/models                      # 添加模型配置
PATCH  /api/models/:id                  # 更新模型配置

# 健康检查
GET    /api/health                      # 服务健康状态
```

### 13.2 核心 API 请求/响应示例

**POST /api/tasks (批量创建任务)**：
```json
// Request
{
  "projectId": "uuid",
  "tasks": [
    {
      "firstFrameAssetId": "uuid-a",
      "lastFrameAssetId": "uuid-b",
      "templateId": "uuid-template-1",
      "promptText": "人物原地转身...",
      "negativePrompt": "face distortion, morphing...",
      "modelId": "mock",
      "modelParams": {
        "duration": 5,
        "resolution": "720P",
        "aspect_ratio": "9:16"
      }
    },
    {
      "firstFrameAssetId": "uuid-a",
      "lastFrameAssetId": "uuid-b",
      "templateId": "uuid-template-2",
      "promptText": "浓密烟雾从左向右飘过...",
      "negativePrompt": "flat 2D smoke...",
      "modelId": "mock",
      "modelParams": {
        "duration": 5,
        "resolution": "720P",
        "aspect_ratio": "9:16"
      }
    }
  ]
}

// Response
{
  "batchId": "uuid",
  "tasks": [
    { "id": "uuid-1", "status": "queued" },
    { "id": "uuid-2", "status": "queued" }
  ]
}
```

---

## 14. 模型 Adapter 设计

### 14.1 Adapter 接口抽象

```typescript
// types/model.ts

interface ModelAdapterConfig {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  isEnabled: boolean;
}

interface GenerationRequest {
  firstFrameUrl: string;
  lastFrameUrl?: string;
  prompt: string;
  negativePrompt?: string;
  params: {
    duration: number;        // seconds
    resolution: string;      // '720P' | '1080P'
    aspectRatio: string;     // '16:9' | '9:16' | '1:1'
    motionStrength?: number; // 0-1
    seed?: number;
  };
}

interface GenerationResult {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  metadata?: Record<string, unknown>;
  error?: string;
}

interface ModelAdapter {
  readonly modelId: string;
  readonly displayName: string;
  readonly capabilities: ModelCapabilities;
  
  // 核心方法
  submitTask(req: GenerationRequest): Promise<{ externalTaskId: string }>;
  pollTaskStatus(externalTaskId: string): Promise<GenerationResult>;
  cancelTask(externalTaskId: string): Promise<void>;
  
  // 工具方法
  validateRequest(req: GenerationRequest): boolean;
  estimateCost(req: GenerationRequest): number; // 分
  buildPrompt(template: string, params: Record<string, string>): string;
}

interface ModelCapabilities {
  supportsFirstLastFrame: boolean;
  supportsImageToVideo: boolean;
  supportsTextToVideo: boolean;
  maxDuration: number;
  supportedResolutions: string[];
  supportedAspectRatios: string[];
  promptLanguages: string[];
  maxPromptLength: number;
}
```

### 14.2 Mock Adapter 实现

```typescript
// adapters/mock.adapter.ts

class MockAdapter implements ModelAdapter {
  readonly modelId = 'mock';
  readonly displayName = 'Mock Provider';
  readonly capabilities: ModelCapabilities = {
    supportsFirstLastFrame: true,
    supportsImageToVideo: true,
    supportsTextToVideo: true,
    maxDuration: 10,
    supportedResolutions: ['480P', '720P', '1080P'],
    supportedAspectRatios: ['16:9', '9:16', '1:1'],
    promptLanguages: ['zh', 'en'],
    maxPromptLength: 2000,
  };

  async submitTask(req: GenerationRequest) {
    const taskId = `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    // 模拟 2-5 秒后完成
    setTimeout(() => {
      this.completeTask(taskId);
    }, 2000 + Math.random() * 3000);
    return { externalTaskId: taskId };
  }

  async pollTaskStatus(externalTaskId: string): Promise<GenerationResult> {
    // 返回随机状态（大部分成功，偶尔失败）
    const rand = Math.random();
    if (rand < 0.05) {
      return { taskId: externalTaskId, status: 'failed', error: 'Mock: random failure' };
    }
    return {
      taskId: externalTaskId,
      status: 'completed',
      videoUrl: '/mock/sample-transition.mp4',  // 预置的示例视频
      thumbnailUrl: '/mock/sample-thumb.jpg',
      duration: 5,
    };
  }

  async cancelTask(externalTaskId: string) {
    // Mock: 直接返回
  }

  validateRequest(req: GenerationRequest): boolean {
    return !!req.firstFrameUrl && !!req.prompt;
  }

  estimateCost(req: GenerationRequest): number {
    return 0; // Mock 免费
  }

  buildPrompt(template: string, params: Record<string, string>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => params[key] || '');
  }
}
```

### 14.3 Adapter 注册表

```typescript
// adapters/registry.ts

const adapterRegistry = new Map<string, ModelAdapter>();

export function registerAdapter(adapter: ModelAdapter) {
  adapterRegistry.set(adapter.modelId, adapter);
}

export function getAdapter(modelId: string): ModelAdapter {
  const adapter = adapterRegistry.get(modelId);
  if (!adapter) throw new Error(`Unknown model: ${modelId}`);
  return adapter;
}

export function listAdapters(): ModelAdapter[] {
  return Array.from(adapterRegistry.values());
}

// 注册
registerAdapter(new MockAdapter());
// 后续注册: registerAdapter(new SeedanceAdapter(config));
```

---

## 15. Prompt 工厂设计

### 15.1 系统架构

```
┌─────────────────────────────────────────────┐
│              Prompt 工厂                     │
│                                              │
│  ┌─────────┐   ┌──────────┐   ┌──────────┐ │
│  │ 模板引擎  │   │ 参数填充  │   │ 模型适配  │ │
│  │          │   │          │   │          │ │
│  │ Handlebars│──▶│ 用户输入  │──▶│ 各模型   │ │
│  │ /Nunjucks│   │ + 默认值  │   │ Prompt   │ │
│  └─────────┘   └──────────┘   │ 格式化   │ │
│                                └──────────┘ │
│  ┌──────────────────────────────────────┐   │
│  │          Prompt 质量检查              │   │
│  │  - 参数完整性检查                      │   │
│  │  - 长度限制检查 (per model)           │   │
│  │  - 敏感词过滤                         │   │
│  │  - Prompt 模板版本管理                │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 15.2 Prompt 模板数据模型

```typescript
interface PromptTemplateData {
  id: string;
  templateId: string;
  modelId: string;  // 每个模型有自己的一套 prompt 模板
  lang: 'zh' | 'en';
  
  // 参数化模板
  templateText: string;  
  // 例: "{{subject}} 做 {{action}}，{{transitionMechanism}}转场，{{cameraMovement}}，{{lighting}}，{{style}}，{{constraints}}"
  
  // 参数定义
  parameters: PromptParameter[];
  
  // 负面词
  negativePrompt: string;
}

interface PromptParameter {
  name: string;           // subject, action, transitionMechanism, ...
  type: 'text' | 'select' | 'number';
  label: string;          // 中文标签
  labelEn: string;        // 英文标签
  defaultValue: string;
  required: boolean;
  options?: {             // 如果是 select 类型
    value: string;
    label: string;
    labelEn: string;
  }[];
  placeholder?: string;
  description?: string;
}
```

### 15.3 Prompt 生成流程

```typescript
// services/prompt-factory.ts

class PromptFactory {
  // 1. 根据转场模板+模型生成 prompt 参数表单
  async getParameterForm(templateId: string, modelId: string, lang: string) {
    const promptTemplate = await db.promptTemplate.findFirst({
      where: { templateId, modelId, lang }
    });
    return promptTemplate.parameters;
  }

  // 2. 根据用户填写的参数 + 首尾帧信息，生成最终 prompt
  async generatePrompt(input: {
    templateId: string;
    modelId: string;
    lang: string;
    params: Record<string, string>;
    firstFrameDescription?: string;  // AI 自动识别的首帧描述
    lastFrameDescription?: string;   // AI 自动识别的尾帧描述
  }) {
    const promptTemplate = await db.promptTemplate.findFirst({
      where: { templateId: input.templateId, modelId: input.modelId, lang: input.lang }
    });
    
    // 参数填充
    let prompt = promptTemplate.templateText;
    const mergedParams = { ...this.getDefaults(promptTemplate.parameters), ...input.params };
    
    for (const [key, value] of Object.entries(mergedParams)) {
      prompt = prompt.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    }
    
    // 模型特定的格式化
    const adapter = getAdapter(input.modelId);
    prompt = adapter.buildPrompt(prompt, mergedParams);
    
    // 验证
    this.validate(prompt, input.modelId);
    
    return {
      prompt,
      negativePrompt: promptTemplate.negativePrompt,
      filledParams: mergedParams,
    };
  }

  // 3. 质量检查
  validate(prompt: string, modelId: string): { valid: boolean; warnings: string[] } {
    const adapter = getAdapter(modelId);
    const warnings: string[] = [];
    
    if (prompt.length > adapter.capabilities.maxPromptLength) {
      warnings.push(`Prompt too long (${prompt.length} > ${adapter.capabilities.maxPromptLength})`);
    }
    
    // 检查是否包含禁用词
    const bannedWords = ['violent', 'gore', 'nsfw', ...];
    for (const word of bannedWords) {
      if (prompt.toLowerCase().includes(word)) {
        warnings.push(`Contains banned word: ${word}`);
      }
    }
    
    return { valid: warnings.length === 0, warnings };
  }
  
  private getDefaults(parameters: PromptParameter[]): Record<string, string> {
    const defaults: Record<string, string> = {};
    for (const param of parameters) {
      defaults[param.name] = param.defaultValue;
    }
    return defaults;
  }
}
```

---

## 16. AI 评估器设计

### 16.1 设计理念（v1.5 实现）

AI 评估器用于自动评估生成结果的质量，帮助用户从大量结果中筛选最佳版本。

```typescript
interface EvaluationResult {
  taskId: string;
  overallScore: number;      // 0-100
  dimensions: {
    transitionSmoothness: number;   // 转场流畅度
    subjectConsistency: number;     // 主体一致性
    promptAdherence: number;        // Prompt 符合度
    visualQuality: number;          // 视觉质量
    motionNaturalness: number;      // 运动自然度
  };
  flags: string[];  // ['face_distorted', 'flickering', 'subject_lost', ...]
  rank: number;     // 在同批任务中的排名
}

// v1.5 实现方式：
// 1. 使用 CLIP/ViT 计算首尾帧与生成视频各帧的相似度，评估一致性
// 2. 使用光流分析评估运动流畅度
// 3. 使用 Laplacian variance 评估清晰度
// 4. 使用美学评分模型评估画面质量
// 5. 加权综合评分

// MVP 阶段：使用启发式规则 + 随机评分（Mock）
class MockEvaluator {
  async evaluate(task: GenerationTask): Promise<EvaluationResult> {
    // 模拟评估
    return {
      taskId: task.id,
      overallScore: 70 + Math.random() * 25,
      dimensions: {
        transitionSmoothness: 70 + Math.random() * 20,
        subjectConsistency: 65 + Math.random() * 25,
        promptAdherence: 75 + Math.random() * 20,
        visualQuality: 70 + Math.random() * 25,
        motionNaturalness: 65 + Math.random() * 30,
      },
      flags: Math.random() < 0.1 ? ['slight_flickering'] : [],
      rank: 0,
    };
  }
}
```

---

## 17. 开发任务拆解

### 17.1 任务总览

下面将开发任务拆解为 Claude Code 可执行的任务块：

### Phase 0: 项目初始化

**Task 0.1: 创建 Next.js 项目**
- `npx create-next-app@latest video-transition-studio --typescript --tailwind --eslint --app --src-dir`
- 安装依赖：zustand, @tanstack/react-query, prisma, @prisma/client, shadcn/ui
- 配置 shadcn/ui 基础组件
- 配置 Tailwind 主题

**Task 0.2: 初始化数据库**
- 配置 Prisma (postgresql)
- 创建所有 schema 并生成 migration
- 创建 seed 脚本（内置 8 个转场模板 + prompt 模板数据）

**Task 0.3: 项目目录结构**
```
src/
├── app/                    # Next.js App Router 页面
│   ├── layout.tsx
│   ├── page.tsx            # 仪表盘
│   ├── projects/
│   │   ├── page.tsx        # 项目列表
│   │   └── [id]/
│   │       └── page.tsx    # 项目详情（核心工作区）
│   ├── templates/
│   │   └── page.tsx        # 模板库
│   ├── assets/
│   │   └── page.tsx        # 素材库
│   └── api/                # API Routes
│       ├── projects/
│       ├── assets/
│       ├── templates/
│       ├── tasks/
│       ├── timeline/
│       └── export/
├── components/
│   ├── ui/                 # shadcn/ui 组件
│   ├── layout/             # 布局组件
│   ├── project/            # 项目相关组件
│   ├── asset/              # 素材相关组件
│   ├── template/           # 模板相关组件
│   ├── task/               # 任务相关组件
│   ├── timeline/           # 时间线组件
│   └── export/             # 导出组件
├── lib/
│   ├── db.ts               # Prisma client
│   ├── store/              # Zustand stores
│   ├── adapters/           # 模型 Adapter
│   ├── services/           # 业务逻辑
│   └── utils/              # 工具函数
├── types/                  # TypeScript 类型
└── seed/                   # 种子数据
```

### Phase 1: 核心功能（Day 1-3）

**Task 1.1: 项目 CRUD**
- 创建 Project 相关的 API 端点
- 创建项目列表页和项目详情页
- 创建 Zustand projectStore

**Task 1.2: 素材上传**
- 实现拖拽上传组件（使用 react-dropzone）
- 素材 API（上传到本地 public/uploads/）
- 素材预览组件
- 首帧/尾帧选择逻辑

**Task 1.3: 转场模板库**
- 种子数据：8 个 MVP 模板 + 对应 prompt 模板
- 模板浏览页（按分类筛选）
- 模板详情弹窗
- 模板选择逻辑

**Task 1.4: Prompt 工厂**
- Prompt 模板引擎（参数替换）
- Prompt 编辑器组件（参数表单 + 实时预览）
- 负面词自动填充

**Task 1.5: Mock Provider**
- MockAdapter 实现
- 模拟生成任务（返回预置示例视频）
- 模拟进度更新

**Task 1.6: 批量生成任务**
- 任务创建 API
- BullMQ 任务队列
- SSE 进度推送
- 任务卡片组件（状态：等待中→生成中→完成/失败）

### Phase 2: 结果和编辑（Day 4-5）

**Task 2.1: 结果墙**
- 结果画廊组件（Grid 布局、响应式）
- 悬停播放预览
- 结果对比模式（并排查看）
- 结果筛选（按模型、按模板）

**Task 2.2: 简单时间线**
- Timeline 数据结构
- Timeline 组件（水平拖拽条）
- 添加/删除/排序时间线条目
- 预览播放（使用 HTML5 video）

**Task 2.3: 视频导出**
- FFmpeg 拼接时间线片段
- 导出进度（SSE）
- 下载导出视频

### Phase 3: 完善（Day 6-7）

**Task 3.1: 仪表盘**
- 最近项目列表
- 快速开始入口
- 使用统计（Mock）

**Task 3.2: 设置页**
- 模型配置（API Key 管理）
- 模型启用/禁用

**Task 3.3: UI 打磨**
- 加载骨架屏
- 错误状态处理
- 空状态引导
- 响应式适配

**Task 3.4: 测试和修复**
- 核心流程端到端测试
- Bug 修复
- 性能优化

---

## 18. 商业化方向

| 阶段 | 商业模式 | 目标用户 | 预估定价 |
|------|---------|---------|---------|
| **MVP** | 免费内测 | 种子用户 100 人 | 免费 |
| **v1.5** | Freemium + 按量付费 | 创作者 1000+ | 免费每月 20 次 / Pro ¥29/月无限 |
| **v2.0** | SaaS 订阅 + 模板市场 | 专业创作者、机构 | ¥29-99/月，模板 ¥1-50/个 |
| **v3.0** | 企业版 + API 服务 | 代运营机构、品牌方 | ¥999+/月，API 按调用量 |

---

## 19. 风险和难点

| 风险 | 等级 | 缓解措施 |
|------|------|---------|
| AI 模型 API 不稳定/限流 | 🔴 高 | 多模型 fallback、任务队列重试、速率限制 |
| 生成结果质量不可控 | 🔴 高 | AI 评估器筛选、支持重抽、Prompt 质量检查 |
| API 成本不可控 | 🟡 中 | 成本预估、用量限制、免费额度提示 |
| 视频生成耗时长 | 🟡 中 | 异步任务、进度推送、后台生成 |
| 模型 API 接口变化 | 🟡 中 | Adapter 模式隔离、版本管理 |
| 法律合规（AI 生成内容） | 🟡 中 | 内容审核、水印、使用条款 |
| 竞品快速跟进 | 🟢 低 | 快速迭代、模板生态壁垒 |

### 技术难点

1. **FFmpeg 视频拼接**：多片段拼接时的关键帧对齐、音频同步
2. **大文件上传**：视频/图片上传的分片、断点续传
3. **实时进度推送**：SSE/WebSocket 的可靠性和重连
4. **多模型 Adapter**：各模型 API 差异大，需做好抽象
5. **浏览器 FFmpeg.wasm**：大文件处理性能瓶颈

---

## 20. 下一步执行建议

### 立即可做的 3 件事

1. **搭建项目骨架**：Next.js + Prisma + shadcn/ui，按 Task 0.1-0.3 执行
2. **种子数据准备**：8 个转场模板 + 16 个 prompt 模板（中英文）
3. **Mock Provider 先跑通**：用预置视频模拟整个生成流程，验证产品逻辑

### 第一周即可验证的核心假设

1. **批量生成体验**：用户是否愿意一次提交多个任务？
2. **模板价值**：预置模板是否降低了 prompt 门槛？
3. **结果对比**：并排对比是否帮助用户快速筛选？
4. **时间线价值**：用户是否需要简单拼接，还是只需要单个转场？

### 建议的团队配置（如果扩展到全功能）

| 角色 | 人数 | 职责 |
|------|------|------|
| 全栈工程师 | 2 | Next.js + API + 数据库 |
| 前端工程师 | 1 | UI 组件、交互体验 |
| AI/ML 工程师 | 1 | 模型接入、评估器、Prompt 优化 |
| 产品设计师 | 1 | 体验设计、用户调研 |

---

## 附录 A: 信息源清单（100+ 条）

| # | 来源 | 类型 | 标题/描述 |
|---|------|------|----------|
| 1 | GitHub | 仓库 | remotion-dev/remotion - React 视频框架 |
| 2 | GitHub | 仓库 | HKUDS/ViMax - 多智能体视频生成 |
| 3 | GitHub | 仓库 | designcombo/react-video-editor - React 视频编辑器 |
| 4 | GitHub | 仓库 | mohyware/clip-js - 浏览器视频编辑器 |
| 5 | GitHub | 仓库 | Anil-matcha/Open-Generative-AI - AI 视频平台 |
| 6 | GitHub | 仓库 | Anil-matcha/Seedance-2.0-API - Seedance SDK |
| 7 | GitHub | 仓库 | Wan-Video/Wan2.1 - 通义万相开源模型 |
| 8 | GitHub | 仓库 | princepainter/Comfyui-PainterFLF2V - 增强首尾帧 |
| 9 | GitHub | 仓库 | raindrop313/ComfyUI-WanVideoStartEndFrames |
| 10 | GitHub | 仓库 | ZeroLu/awesome-seedance - Seedance 资源合集 |
| 11 | GitHub | 仓库 | YouMind-OpenLab/awesome-seedance-2-prompts |
| 12 | GitHub | 仓库 | AGI-Ruby/ai-GPT_Image2-Seedance_2.0-video-skills |
| 13 | GitHub | 仓库 | liangdabiao/Seedance2-Storyboard-Generator |
| 14 | GitHub | 仓库 | rediumvex/ai-video-generator-claude |
| 15 | GitHub | 仓库 | myccarl/ai-shortVideo-pipeline |
| 16 | GitHub | 仓库 | tsensei/OpenReels |
| 17 | GitHub | 仓库 | numbpil3d/ffmpeg-ai |
| 18 | GitHub | 仓库 | mutonby/openshorts |
| 19 | GitHub | 仓库 | SaarD00/AI-Youtube-Shorts-Generator |
| 20 | GitHub | 仓库 | elahlabs/elah |
| 21 | GitHub | 仓库 | ncounterspecialist/twick |
| 22 | GitHub | 仓库 | Augani/openreel-video |
| 23 | GitHub | 仓库 | 0xsline/StoryGen-Atelier |
| 24 | GitHub | 仓库 | Alex-safari/Hollywood-Quality-UGC-Ad-Generator |
| 25 | GitHub | 仓库 | b3ops/Chain-Grok-Imagine-Generations-for-Evolving-Videos |
| 26 | GitHub | 仓库 | morphicfilms/frames-to-video |
| 27 | GitHub | 仓库 | TIGER-AI-Lab/ConsistI2V |
| 28 | GitHub | 仓库 | JuneYaooo/awesome-ai-media |
| 29 | GitHub | 仓库 | aiandcivilization/Img2Vid-Prompts |
| 30 | GitHub | 仓库 | Emily2040/seedance-2.0 |
| 31 | GitHub | 仓库 | mcp-use/remotion-mcp-app |
| 32 | GitHub | 仓库 | wilwaldon/Claude-Code-Video-Toolkit |
| 33 | 微信公众号 | 教程 | 可灵2.1首尾帧外挂级教程 (uisdc.com) |
| 34 | 微信公众号 | 教程 | AI视频终极公式：一键解锁电影级转场 (藏师傅) |
| 35 | 微信公众号 | 教程 | 首尾帧玩出电影感！5个高级玩法与技巧 |
| 36 | 微信公众号 | 教程 | 首尾帧转场衔接进阶指南 |
| 37 | 微信公众号 | 教程 | 太燃了，即梦3.0首尾帧玩法大揭秘 |
| 38 | 微信公众号 | 教程 | 帅炸！爆款乌鸦覆面转场视频 |
| 39 | 微信公众号 | 教程 | 独家拆解！抖音亿级爆款异世界转场 |
| 40 | 微信公众号 | 教程 | 海螺AI首尾帧运镜实操分享 |
| 41 | 微信公众号 | 教程 | 便宜又好用！即梦AI 3.0首尾帧也能出大片 |
| 42 | 微信公众号 | 教程 | 收藏！即梦AI首尾帧玩法全解 |
| 43 | 微信公众号 | 教程 | 收藏！即梦AI首尾帧第二弹 |
| 44 | 微信公众号 | 教程 | 点赞过亿的即梦首尾帧模板 |
| 45 | 微信公众号 | 教程 | 第四篇：即梦3.0首尾帧测试全攻略 |
| 46 | 微信公众号 | 教程 | 不用AE也能做广告片！海螺新版首尾帧10个实测 |
| 47 | 微信公众号 | 教程 | 赛博国风混搭！AI首尾帧4大反套路示范 |
| 48 | 微信公众号 | 教程 | 一晚上怒烧Seedance 3000积分，实测提示词技巧 |
| 49 | 微信公众号 | 教程 | 保姆级Seedance 2.0实操教程 |
| 50 | 微信公众号 | 教程 | 用Seedance 2.0两个月，总结出1提示词心法 |
| 51 | 微信公众号 | 教程 | 通义万相新模型开源，首尾帧图一键生成特效视频 |
| 52 | 微信公众号 | 教程 | 海螺首尾帧杀疯了，一个能打的都没有 |
| 53 | 微信公众号 | 教程 | Nano Banana + 海螺首尾帧，热血动漫即视感来了 |
| 54 | CSDN | 教程 | 海螺首尾帧杀疯了 (MaNongXf) |
| 55 | CSDN | 教程 | 浏览器视频处理革命：ffmpeg.wasm + React实战 |
| 56 | CSDN | 教程 | 通义万相新模型开源 (xiaozhude) |
| 57 | CSDN | 教程 | 即梦AI转场秘籍 (设计达人) |
| 58 | 掘金 | 教程 | 不用上传，不用安装：纯前端实现专业级视频编辑器 |
| 59 | 36氪 | 报道 | 马斯克炫酷变身毒液！实测通义Wan2.1首尾帧视频模型 |
| 60 | 阿里云 | 官方文档 | 通义万相 Wanx 视频生成 API |
| 61 | 阿里云 | 官方文档 | 万相-图生视频-视频特效 |
| 62 | 阿里云 | 帮助文档 | Text-to-video/Image-to-video prompt guide |
| 63 | Cloudflare | 文档 | Seedance 2.0 (ByteDance) AI docs |
| 64 | fal.ai | 教程 | How to Use Seedance 2.0 Like a Pro |
| 65 | sjinn.ai | 教程 | The Ultimate Guide to Seedance 2.0 |
| 66 | Runway | 官方 | Creating with Seedance 2.0 |
| 67 | Morph Studio | 教程 | Seedance 2.0 Multimodal Playbook |
| 68 | LumeFlow | 教程 | Seedance 2.0 Prompt Guide |
| 69 | Atlabs AI | 教程 | Kling 3.0 Prompt Guide |
| 70 | Atlabs AI | 教程 | Seedance 2.0 Prompting Guide |
| 71 | Skywork AI | 教程 | Best Prompts for Veo 3.1 |
| 72 | Promptomania | 教程 | Pika 2.0 Prompting Guide |
| 73 | Picsart | 教程 | Best Seedance 2.0 Prompts |
| 74 | Picsart | 教程 | Best Prompts For AI Video Generators |
| 75 | GoEnhance | 评测 | Veo 3.1 vs Sora 2 Review |
| 76 | DojoClip | 教程 | How to Write Better Prompts for AI Video with Start+End Frames |
| 77 | Descript | 教程 | Last frame: create custom AI video transitions |
| 78 | Higgsfield | 教程 | How to Keep Viewers Hooked Through Scene Changes |
| 79 | Lemon8 | 教程 | Boost Your Generative AI Video Success with Start/End Frames |
| 80 | Kling AI | 官方 | Text-to-Video Quickstart |
| 81 | Comfy.org | 工作流 | Seedance1.0 Pro: Start End to Video |
| 82 | Comfy.org | 博客 | Frame Control Unlocked: Seedance Pro in ComfyUI |
| 83 | HuggingFace | 模型 | GegenDenTag/comfyui-wan-video-2.2-t2v-first-last-frame-workflow |
| 84 | HuggingFace | 模型 | Wan-AI/Wan2.2-I2V-A14B |
| 85 | HuggingFace | 模型 | TIGER-Lab/ConsistI2V |
| 86 | arxiv | 论文 | FFGo: First Frame as Conceptual Memory Buffer (UMD/USC/MIT) |
| 87 | arxiv | 论文 | Versatile Transition Generation with Image-to-Video Diffusion |
| 88 | BAAI | 报道 | 视频模型原生支持动作一致，只是你不会用！揭开「首帧」的秘密 |
| 89 | BAAI | 报道 | 马斯克炫酷变身毒液！实测通义Wan2.1首尾帧视频模型 |
| 90 | 开源中国 | 报道 | MiniMax 海螺 AI 首尾帧功能上线 |
| 91 | 站长之家 | 报道 | MiniMax海螺AI首尾帧功能在网页版和APP双端正式上线 |
| 92 | 华尔街见闻 | 分析 | 赛道Hyper：可灵AI角逐首尾帧生成战场 |
| 93 | 证券之星 | 报道 | 破解AI视频转场难题 可灵2.1最强首尾帧上线 |
| 94 | 东方财富 | 报道 | 破解AI视频转场难题 可灵2.1最强首尾帧上线 |
| 95 | 知乎专栏 | 分析 | AI视频生成终极突破：首尾帧技术完整应用指南 |
| 96 | dev.to | 教程 | Skip FFMPEG Pain: Use This React SDK for Timeline-Based Video Editing |
| 97 | Vercel | 社区 | Building Seq: An AI-Native Video Editor |
| 98 | Hacker News | 讨论 | Show HN: ClipJS - Edit your videos from a PC or phone |
| 99 | Hacker News | 讨论 | I open sourced KubeezCut a browser-based video editor |
| 100 | market.dev | 生态 | clip-js Ecosystem Directory |
| 101 | market.dev | 生态 | video-editor-wasm-react Ecosystem Directory |
| 102 | B站 | 视频教程 | 海螺首尾帧上线！11种高阶玩法轻松拿捏 |
| 103 | 飞书 | 测评 | 烧5w积分，全面测评把首尾帧"卷王"抓出来 |
| 104 | Podscan | 播客 | How I use Veo3 + Sora 2 to create Viral AI Videos (300M+ views) |
| 105 | AI Fire Daily | 播客 | The AI UGC Factory - How to Generate Unlimited Product Ads |

---

## 附录 B: MVP 第一周开发计划

### Day 1 (星期一): 项目骨架 + 数据库
- [ ] 创建 Next.js 项目 + 安装所有依赖
- [ ] 配置 Tailwind + shadcn/ui 基础组件
- [ ] 设计并创建 Prisma Schema
- [ ] 运行 migration + 创建 seed 脚本
- [ ] 创建基础布局组件（侧边栏导航）
- [ ] 搭建 API 基础框架

### Day 2 (星期二): 项目和素材
- [ ] 项目 CRUD 完整实现（页面 + API）
- [ ] 素材上传组件（拖拽 + 预览）
- [ ] 素材存储（本地 public/uploads/）
- [ ] 项目详情页布局
- [ ] 首帧/尾帧选择交互

### Day 3 (星期三): 模板和 Prompt
- [ ] 种子数据：8 个模板 + 16 个 prompt 模板
- [ ] 模板浏览页 + 模板选择
- [ ] Prompt 工厂：参数表单 + 实时预览
- [ ] MockAdapter 实现
- [ ] 批量任务创建 API

### Day 4 (星期四): 任务和结果
- [ ] BullMQ 任务队列
- [ ] 任务状态管理（pending→queued→processing→completed/failed）
- [ ] SSE 进度推送
- [ ] 结果墙组件（Grid 画廊）
- [ ] 结果预览播放

### Day 5 (星期五): 时间线和导出
- [ ] Timeline 数据结构实现
- [ ] 时间线组件（水平拖拽、排序）
- [ ] 添加/删除时间线条目
- [ ] FFmpeg 拼接导出
- [ ] 导出进度 + 下载

### Day 6 (星期六): 仪表盘和完善
- [ ] 仪表盘页面
- [ ] 设置页面（模型配置）
- [ ] 错误处理和空状态
- [ ] 骨架屏加载状态
- [ ] 响应式适配

### Day 7 (星期日): 测试和修复
- [ ] 核心流程端到端测试
- [ ] Bug 修复
- [ ] 性能优化
- [ ] 代码 review 和重构
- [ ] README 和文档

---

## 附录 C: Claude Code 开发任务 Prompt

以下是可直接给 Claude Code 执行的第一个开发任务 prompt：

```
## 任务：AI 视频转场工作台 - Phase 0 项目初始化

### 1. 创建 Next.js 项目
在 /Users/huabi/code/video-transition-studio/ 创建 Next.js 14+ App Router 项目：
- TypeScript
- Tailwind CSS
- ESLint
- src/ 目录

### 2. 安装依赖
```bash
npm install zustand @tanstack/react-query prisma @prisma/client
npm install bullmq ioredis
npm install react-dropzone
npm install @ffmpeg/ffmpeg @ffmpeg/util
npm install uuid
npm install -D @types/uuid
```

### 3. 初始化 shadcn/ui
运行 `npx shadcn@latest init` 并添加以下组件：
- button, card, dialog, dropdown-menu, input, label
- select, separator, sheet, skeleton, tabs
- textarea, toast, tooltip, badge, progress
- scroll-area, slider, switch, table, form

### 4. 创建 Prisma Schema
按照调研报告第 12 节的 schema 创建 prisma/schema.prisma，包含：
- Project, Asset, TransitionTemplate, PromptTemplate
- GenerationTask, TimelineEntry, ModelConfig

运行 `npx prisma migrate dev --name init`

### 5. 创建种子数据
创建 prisma/seed.ts，包含：
- 8 个内置转场模板（转身变身、空翻变身、衣摆遮挡、甩头变身、抬手遮挡、镜头推进、光束闪白、烟雾溶解）
- 每个模板对应 2 个 PromptTemplate（中文 + 英文），使用 mock 模型 ID
- Prompt 模板使用 Handlebars 风格的参数占位符

### 6. 创建目录结构
按照 Task 0.3 的目录结构创建所有空文件

### 7. 创建基础布局
- src/app/layout.tsx: 根布局，包含侧边栏导航
- src/app/page.tsx: 仪表盘（简单占位）
- 侧边栏导航：仪表盘、项目、模板库、素材库、设置

### 8. 创建 Prisma Client 单例
src/lib/db.ts

### 输出要求：
- 每个文件创建/修改后，运行 `npx tsc --noEmit` 确认类型无误
- 完成后运行 `npm run dev` 确认可以正常启动
- 数据库 migration 成功后运行 seed 脚本填充初始数据
```

---

> **报告编写说明**：本报告基于 100+ 条信息源，包括 GitHub 开源项目、AI 视频模型官方文档、中文社区教程（微信公众号、CSDN、掘金、知乎、B站）、英文社区资源（Reddit、Hacker News、dev.to）、学术论文和播客。所有 prompt 模板均由本人根据调研数据原创编写，遵循业界验证的 prompt 工程最佳实践。抖音链接无法直接访问，相关分析基于同类内容的公开教程和反向分析。
