<p align="center">
  <img src="./docs/assets/logo.svg" width="96" alt="Video Transition Studio" />
</p>

<h1 align="center">转场工作台</h1>
<h3 align="center">Video Transition Studio</h3>

<p align="center">
  <strong>画布式 AI 视频创作平台 · 首尾帧转场 · 单帧生视频 I2V · 441 条 Prompt 资产</strong>
</p>

<p align="center">
  <a href="https://github.com/Liuhb1024/video-transition-studio"><img src="https://img.shields.io/github/stars/Liuhb1024/video-transition-studio?style=for-the-badge&logo=github&color=181717&logoColor=white" alt="GitHub stars" /></a>
  <a href="https://github.com/Liuhb1024/video-transition-studio"><img src="https://img.shields.io/github/last-commit/Liuhb1024/video-transition-studio?style=for-the-badge&logo=git&color=555&logoColor=white" alt="Last commit" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Private-64748b?style=for-the-badge" alt="License" /></a>
</p>

<p align="center">
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js_14-000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" /></a>
  <a href="https://www.prisma.io"><img src="https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma" /></a>
  <a href="https://www.postgresql.org"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://redis.io"><img src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind" /></a>
</p>

<p align="center">
  <a href="#-特性">特性</a> ·
  <a href="#-架构">架构</a> ·
  <a href="#-快速开始">快速开始</a> ·
  <a href="#-配置">配置</a> ·
  <a href="#-工作流">工作流</a> ·
  <a href="#-faq">FAQ</a>
</p>

---

> 面向短视频 / 影视创作者的 **节点画布工作台**。上传关键帧或单帧参考图，连接模板与 Prompt，经 DMXAPI 调用 Seedance、Kling、Vidu 等模型生成视频，编排时间线并导出 MP4。

<!-- 有截图后可替换下方占位 -->
<!-- <p align="center"><img src="./docs/assets/demo-dashboard.png" width="920" alt="Dashboard" /></p> -->

---

## ✨ 特性

<table>
<tr>
<td width="50%" valign="top">

### 🎨 画布工作流

React Flow 节点编排：素材、转场模板、I2V Prompt、生成任务、时间线。连线即逻辑，状态与进度实时可见。

### 🎬 首尾帧转场

首帧 + 尾帧 + 转场模板 → Seedance / Kling / Vidu 生成电影感过渡片段，支持运镜、时长、分辨率等参数。

### 🖼️ 单帧生视频 I2V

单张参考图 + **220 条 I2V Prompt**（武术运镜、景别机位、民俗英歌等）+ VLM 单图分析，一键生成动态视频。

</td>
<td width="50%" valign="top">

### 📚 Prompt 资产库

**441 条**结构化 Prompt（221 转场 + 220 I2V），侧栏分类筛选，拖入节点即用；支持视频 / 双帧 / 单帧 VLM 分析回填。

### 📊 专业工作台

项目统计、生成趋势、模型调用分布与排行；DMXAPI 风格仪表盘，时段问候与数据概览。

### 🔐 多租户接入

每用户可配置 **独立 DMXAPI Key** 与 **腾讯云 COS**；Key AES 加密存储，他人部署不消耗你的额度。

</td>
</tr>
</table>

| | |
|:---:|:---:|
| 🧩 **8 种内置转场模板** | 形变 · 溶解 · 故障 · 粒子 · 涂抹 · 3D 运镜 · 光 leak · 自定义 |
| 🎞️ **时间线导出** | 批量对比生成结果，编排时间线，FFmpeg 一键导出 MP4 |
| 🌓 **深色主题** | 专业 SaaS 视觉，适配长时间创作 |
| 👤 **账号隔离** | NextAuth 注册登录，项目 / 素材 / 成本按用户隔离 |

---

## 🏗 架构

```mermaid
flowchart TB
  subgraph Client["🖥️ 前端"]
    Landing["Landing"]
    Dashboard["工作台"]
    Canvas["画布编辑器"]
  end

  subgraph API["⚡ Next.js API"]
    Auth["NextAuth"]
    Projects["Projects / Assets"]
    Gen["Generations"]
    Prompts["Prompts / VLM"]
    Integrations["用户接入配置"]
  end

  subgraph Workers["🔧 后台"]
    Queue["BullMQ + Redis"]
    Adapters["Seedance / Kling / Vidu"]
  end

  subgraph External["☁️ 外部服务"]
    DMX["DMXAPI"]
    COS["腾讯云 COS / Local"]
    PG["PostgreSQL"]
  end

  Client --> API
  Gen --> Queue --> Adapters --> DMX
  Projects --> COS
  Integrations --> PG
  API --> PG
  Prompts --> DMX
```

---

## 🛠 技术栈

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,postgres,redis,prisma,docker&theme=dark" alt="Tech stack" />
</p>

| 层级 | 选型 |
|------|------|
| **框架** | Next.js 14 App Router · React 18 · TypeScript |
| **UI** | Tailwind CSS · Radix UI · React Flow · shadcn 风格组件 |
| **状态** | Zustand · TanStack Query |
| **认证** | NextAuth.js · Credentials · bcrypt |
| **数据** | PostgreSQL · Prisma ORM |
| **队列** | Redis · BullMQ |
| **存储** | 本地 `storage/` 或腾讯云 COS |
| **AI** | [DMXAPI](https://www.dmxapi.cn) 网关 · Seedance · Kling · Vidu · VLM · LLM |
| **媒体** | sharp · FFmpeg（导出） |

---

## 🚀 快速开始

### 前置条件

| 工具 | 版本 | 必需 |
|------|------|:----:|
| Node.js | 20+ | ✅ |
| PostgreSQL | 14+ | ✅ |
| Redis | 6+ | ✅ |
| FFmpeg | 任意 | 导出 MP4 时需要 |
| DMXAPI Key | — | ✅ |

### 安装

```bash
git clone https://github.com/Liuhb1024/video-transition-studio.git
cd video-transition-studio
npm install
```

### 环境变量

```bash
cp .env.example .env.local
ln -sf .env.local .env   # Prisma CLI 需要 .env
```

`.env.local` 最小配置：

```env
DATABASE_URL="postgresql://USER:PASS@localhost:5432/video_transition_studio?schema=public"
NEXTAUTH_SECRET="运行: openssl rand -hex 32"
NEXTAUTH_URL="http://localhost:3000"
REDIS_URL="redis://127.0.0.1:6379"
DMXAPI_KEY="sk-your-dmxapi-key"
STORAGE_DRIVER=local
```

> 💡 本地开发用 `STORAGE_DRIVER=local` 即可，无需 COS。

### 数据库

```bash
npx prisma migrate dev
npm run prisma:seed
```

Seed 写入：8 个转场模板 · 模型配置 · **441 条 Prompt 资产**。

### 启动

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) → **注册** → **工作台** → **新建项目** → 进入画布。

---

## 🔐 配置

### 方式 A · 平台统一（小团队 / 自托管）

部署者在 `.env.local` 配置 `DMXAPI_KEY`、COS 等，所有用户默认共享（适合内部使用）。

### 方式 B · 每人自带 Key（开源分发推荐）

| 谁配 | 配什么 | 效果 |
|------|--------|------|
| 部署者 | `DATABASE_URL` · `NEXTAUTH_SECRET` · `REDIS_URL` | 基础运行 |
| 每个用户 | **模型设置 → 接入配置** | 自己的 DMX Key + COS |

用户 Key **AES-256-GCM 加密**入库，API 仅返回脱敏值（如 `sk****abcd`）。

### 环境变量一览

| 变量 | 说明 | 默认 |
|------|------|------|
| `DATABASE_URL` | PostgreSQL 连接串 | — |
| `NEXTAUTH_SECRET` | Session 加密 | — |
| `NEXTAUTH_URL` | 站点 URL | — |
| `REDIS_URL` | 生成队列 | `redis://127.0.0.1:6379` |
| `DMXAPI_KEY` | 平台默认 DMX Key | — |
| `DMXAPI_BASE_URL` | DMX 网关 | `https://www.dmxapi.cn/v1` |
| `STORAGE_DRIVER` | `local` / `cos` | `local` |
| `COS_*` | 腾讯云对象存储 | COS 模式必填 |
| `INTEGRATION_ENCRYPTION_KEY` | 用户 Key 加密 | 缺省用 `NEXTAUTH_SECRET` |

---

## 🔄 工作流

### 首尾帧转场

```mermaid
flowchart LR
  A["🖼️ 首帧素材"] --> T["📋 转场模板"]
  B["🖼️ 尾帧素材"] --> T
  T --> G["⚡ 生成节点"]
  G --> R["🎥 结果"]
  R --> TL["🎞️ 时间线"]
  TL --> MP4["📦 导出 MP4"]
```

### 单帧 I2V

```mermaid
flowchart LR
  F["🖼️ 单帧素材"] --> I2V["✨ I2V Prompt 节点"]
  P["📚 I2V 库"] --> I2V
  I2V --> G["⚡ 生成节点"]
  G --> R["🎥 视频结果"]
```

---

## 📁 项目结构

```
video-transition-studio/
├── docs/
│   ├── assets/           # Logo、截图等资源
│   └── prompt-assets/    # Prompt 语料源（221 + 220）
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts           # 模板 + 模型 + Prompt 入库
├── src/
│   ├── app/              # 页面 & API Routes
│   ├── features/         # 画布、项目、设置
│   ├── components/       # UI 组件
│   └── lib/              # DMX · 存储 · 队列 · 生成适配器
├── .env.example
└── storage/              # 本地存储（gitignore）
```

---

## 📜 常用命令

```bash
npm run dev              # 开发
npm run build            # 构建
npm run lint             # Lint
npm run db:migrate       # 迁移（自动读 .env.local）
npm run prisma:seed      # 重新 seed
npx prisma migrate deploy  # 生产迁移
```

---

## 🛡️ 安全 · 推 GitHub 前

```bash
npm run check:secrets
git status
git config core.hooksPath .githooks   # 可选：启用 pre-commit 密钥扫描
```

确认 **未提交**：`.env` · `.env.local` · `storage/` · 任何真实 Key。

已在 `.gitignore` 排除，正常 `git add .` 不会泄露密钥。

---

## ❓ FAQ

<details>
<summary><strong>Prisma 报错 <code>Environment variable not found: DATABASE_URL</code></strong></summary>

Prisma 只读 `.env`，不读 `.env.local`。执行：

```bash
ln -sf .env.local .env
```

或使用 `npm run db:migrate`。
</details>

<details>
<summary><strong>生成任务一直排队</strong></summary>

检查 Redis 是否运行、`REDIS_URL` 是否正确。生成依赖 BullMQ Worker，需 Redis 在线。
</details>

<details>
<summary><strong>DMX 报错未配置 Key</strong></summary>

在 `.env.local` 设置 `DMXAPI_KEY`，或在 **模型设置 → 接入配置** 填写个人 Key 并保存。
</details>

<details>
<summary><strong>导出 MP4 失败</strong></summary>

安装 FFmpeg：`brew install ffmpeg`（macOS）或 `apt install ffmpeg`（Linux）。
</details>

<details>
<summary><strong>别人 clone 后能直接用吗？</strong></summary>

可以。自备 PostgreSQL、Redis、DMXAPI Key，按本文 **快速开始** 执行即可。每人可在设置页配置自己的 Key 与 COS，与你的资源完全隔离。
</details>

---

## 🤝 贡献

欢迎 Issue / PR。提交前请确保 `npm run lint` 与 `npx tsc --noEmit` 通过。

---

## 📄 License

Private — 二次部署请遵守 [DMXAPI](https://www.dmxapi.cn)、腾讯云及各模型服务商使用条款。

---

<p align="center">
  <sub>Built with Next.js · Prisma · DMXAPI</sub>
</p>

<p align="center">
  <a href="https://github.com/Liuhb1024/video-transition-studio">⭐ Star on GitHub</a>
</p>
