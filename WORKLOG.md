# Work Log — AI Video Transition Studio

**Repo:** https://github.com/Liuhb1024/video-transition-studio  
**Branch:** main  
**Last updated:** 2026-06-12

## Session 1 — 2026-06-12

### Phase 0: Project Initialization (DONE)

| # | Task | Status | Notes |
|---|---|---|---|
| 0.1 | Git init + remote + .gitignore | ✅ Done | Initialized git repo, set `origin`, fetched remote, created initial docs commit. |
| 0.2 | Scaffold Next.js 14 + deps | ✅ Done | App Router, TypeScript, Tailwind, Prisma, NextAuth, Zustand, React Query, shadcn-style components, dependencies installed. |
| 0.3 | Prisma schema + migrate | ✅ Done | PostgreSQL in Docker `ac-postgres`, migrations `init` and `phase_core_fields` applied. |
| 0.4 | NextAuth.js setup | ✅ Done | Credentials provider, bcrypt-compatible hashing, JWT session, register API, login/register pages. |
| 0.5 | App layout | ✅ Done | Sidebar, topbar, main slot, route skeletons. |
| 0.6 | Landing page (/) | ✅ Done | Hero + 3 feature cards. |
| 0.7 | Asset upload (local) | ✅ Done | Drag-and-drop upload, PNG/JPG/WEBP validation, 20MB limit, sharp thumbnail, Zustand queue. |
| 0.8 | Seed templates (8) | ✅ Done | 8 templates and Mock Provider seeded. |

## Session 2 — 2026-06-12

### Phase 1+2: MVP Core Business Features (DONE)

| Module | Status | Notes |
|---|---|---|
| Database baseline | ✅ Done | `.env.local` points to `ac-postgres`; `video_transition_studio` database created; seed verified with 8 templates and 1 model config. |
| Project CRUD + frame pairs | ✅ Done | `/projects`, create form, soft delete via `deletedAt`, `/projects/[id]` workspace, frame upload/pair creation/descriptions. |
| Template browsing + apply | ✅ Done | `/templates` grouped by category; `/templates/[id]` detail; project workspace can select template and frame pair. |
| Prompt Factory | ✅ Done | Variable extraction/rendering, `/prompts` editor, parameter form, saved PromptRecord favorites/history. |
| Mock AI Provider + generation pipeline | ✅ Done | `ModelAdapter` interface, `MockAdapter`, `GenerationTask`, `GenerationResult`, mock MP4 generation with FFmpeg, retry/re-roll. |
| BullMQ queue + SSE | ✅ Done | Redis `redis7` with password in `.env.local`; lazy queue/worker init; task stream endpoint added. |
| Result Gallery | ✅ Done | Result grid with video playback, score, model label, download, timeline add, retry, compare mode, sort/filter controls. |
| Mock AI evaluation | ✅ Done | 5-dimension mock evaluator with weighted total score; score bars in result cards. |
| Timeline editor | ✅ Done | Single-track timeline, add from result wall, clip order/trim inputs. |
| FFmpeg export | ✅ Done | `/api/exports`, FFmpeg concat, export progress stream, completed MP4 media URL. |
| Cost tracking | ✅ Done | `$0.01` per completed mock generation; dashboard totals and simple recent volume chart. |

### Verification

- `npm run db:migrate -- --name init`: passed.
- `npm run db:migrate -- --name phase_core_fields`: passed.
- `npm run prisma:seed`: passed.
- Register API smoke: `201 Created`.
- NextAuth credentials smoke: `302 Found` with session token.
- End-to-end API smoke: register → login → create project → upload first/last frames → create frame pair → render prompt → submit generation → first task hit expected 10% mock failure → retry completed → result added to timeline → export completed with MP4 URL.
- `npx tsx --test src/lib/prompt/render.test.ts src/lib/evaluation/mock-evaluator.test.ts`: 2 passed, 0 failed.
- `npm run lint`: passed with no warnings.
- `npm run build`: passed. Next still logs a non-fatal SWC lockfile patch warning because local Node TLS certificate validation fails when fetching npm metadata.

### Decisions

- Source code is organized under `src/`: `src/app` for App Router pages/API routes, `src/components` for shared UI/layout, `src/features` for domain frontend modules, `src/lib` for shared runtime utilities, and `src/types` for type extensions.
- Prisma schema and seed remain in `prisma/`.
- Prisma CLI scripts explicitly source `.env.local`, because Prisma does not automatically load `.env.local`.
- BullMQ queue and worker are lazily initialized inside API usage so Next build does not connect to Redis.
- Mock generation creates real local MP4 files with FFmpeg when available; export uses FFmpeg concat and fails gracefully if FFmpeg is absent.
- Result media is served through `/api/media/...` from the ignored local `storage/` directory.
- MVP auth uses `bcryptjs` for bcrypt-compatible hashing to avoid native build friction.
- shadcn/ui is represented by initialized `components.json` plus local shadcn-style Radix/Tailwind components used by current routes.

### Problems / Residual Risks

- `npm run build` exits 0 but logs Next's SWC lockfile patch warning due local TLS issuer validation (`UNABLE_TO_GET_ISSUER_CERT_LOCALLY`).
- Mock provider intentionally has a deterministic 10% failure path; the e2e smoke exercised retry after one expected failure.
- UI is MVP-complete but intentionally desktop-focused per current scope; mobile polish remains out of scope.

## Session 3 — 2026-06-12

### Phase 3: Real AI Model Integration (PARTIAL REAL VALIDATION)

| Module | Status | Notes |
|---|---|---|
| DMXAPI environment | ✅ Done | Added local `.env.local` values for `DMXAPI_KEY`, `DMXAPI_BASE_URL`, and dev-only `DMXAPI_INSECURE_TLS=true`; `.env.local` remains gitignored. |
| Model registry | ✅ Done | Added `ModelType`, model descriptions/default params/stat counters, and seeded 8 models: 2 Seedance video, DeepSeek LLM, Doubao VLM, 3 image models, and Mock. |
| SeedanceAdapter | ✅ Implemented / blocked by quota | Implemented real submit/poll/download flow, external task ID persistence, local MP4 download, cost calculation path, and worker integration. Real submit reached DMXAPI after payload fixes, then failed with quota exhausted. |
| DeepSeek Prompt generation | ✅ Real call verified | Added `POST /api/prompts/generate`, system prompt based on research prompt formula, Prompt Factory and project workspace AI generation buttons. Real call returned Chinese prompt text. |
| VLM frame description | ✅ Real call verified | Added `POST /api/frames/describe` with structured Chinese description format. Real call returned six-field structured frame description. |
| Image adapters | ✅ Real Seedream verified | Added `ImageAdapter`, Seedream/Gemini/GPT image adapter implementations, `/api/images/edit`, Asset creation for edited images. Seedream real call returned image URL and downloaded 2048x2048 image. |
| Model settings page | ✅ Done | `/settings` now lists models grouped by type, prices/default params/call stats, and has DMXAPI connection test. |
| Generation model selector | ✅ Done | Project generation UI lists VIDEO/MOCK models and submits selected model slug. Worker resolves to real `modelId`. |
| Error handling / fallback | ✅ Done | Missing key, API failures, quota failure, dry-run mode, and Mock fallback paths are handled with explicit errors or existing mock model. |

### Phase 3 Verification

- `npm run db:migrate -- --name phase3_models`: passed.
- `npm run prisma:seed`: passed.
- Model registry DB check: VIDEO=2, LLM=1, VLM=1, IMAGE=3, MOCK=1.
- DeepSeek real smoke: passed; returned Chinese prompt text with usage metadata.
- VLM real smoke: passed; returned structured Chinese description.
- Seedream real smoke: passed; downloaded edited image to local `storage/edited/...`.
- Seedance real smoke: request format fixed through DMXAPI validation; final call failed because DMXAPI quota was exhausted (`RemainQuota` negative). No successful Seedance video could be generated under current account state.
- `npx tsx --test src/lib/prompt/render.test.ts src/lib/evaluation/mock-evaluator.test.ts`: 2 passed, 0 failed.
- `npm run lint`: passed with no warnings.
- `npm run build`: passed. Next still logs non-fatal SWC lockfile patch warning due local TLS issuer validation.

### Phase 3 Decisions

- Real DMXAPI calls are centralized in `src/lib/dmx/client.ts` and never log the API key.
- `DMXAPI_INSECURE_TLS=true` is supported only outside production to work around this machine's local Node TLS issuer failure.
- Seedance submit uses raw `Authorization: {api_key}`; query uses `Authorization: Bearer {api_key}` as required.
- Seedance payload uses direct `input` array items with `type: text/image_url`; image items use `image_url: { url }` and roles `first_frame` / `last_frame`.
- Image editing stores outputs as new `Asset` rows with `sourceAssetId` and model metadata.
- Direct one-off smoke calls were not counted in `model_configs` stats unless they went through app APIs; app API paths do update counters/costs.

### Phase 3 Problems / Residual Risks

- DMXAPI quota is currently exhausted, blocking the required successful real Seedance video validation.
- This machine needs `DMXAPI_INSECURE_TLS=true` for Node fetch to reach DMXAPI because local certificate validation fails. Production should keep this false and fix CA trust instead.
- Gemini and GPT image adapters are implemented against documented DMXAPI-style endpoints but were not real-called to avoid further spending after quota failure.

## Session 4 — 2026-06-12

### Phase 3.1: Real Model Integration Fixes (DONE WITH QUOTA BLOCKERS)

| Issue | Status | Notes |
|---|---|---|
| A. Seedance Fast request format | ✅ Fixed | Re-read Standard/Fast docs and fixed payload to `input` array items: text item without role, then `first_frame` and `last_frame` image_url object items. Added `buildSeedancePayload` + `validateSeedancePayload` test. |
| A. Seedance dry-run on insufficient balance | ✅ Done | Added `SEEDANCE_DRY_RUN` / `DMXAPI_DRY_RUN` behavior: constructs request body, logs full request payload, validates structure locally, does not send request, returns clear recharge message. |
| B. GPT Image adapter | ✅ Implemented / quota-blocked real call | Reworked to documented multipart `/images/edits` style. Real call reached DMXAPI and failed with quota exhausted. |
| B. Gemini Flash Image adapter | ✅ Implemented / quota-blocked real call | Reworked to Gemini `/v1beta/models/{model}:generateContent` using `x-goog-api-key` and inline image data. Real call reached DMXAPI and failed with quota exhausted. |
| B. Multi-image fusion | ✅ Implemented | Seedream fusion sends `image` as an array of base64 data URLs. Gemini fusion sends multiple inline image parts. Dry-run two-image fusion verified for both paths. Real fusion attempts reached DMXAPI and failed with quota exhausted. |
| B. Frontend image model selector | ✅ Done | Project frame manager image edit/fusion panel now lets the user choose Seedream, Gemini, or GPT Image. |

### Phase 3.1 Documents Checked

- `doubao-seedance-2-0-first-last-frame-video.html`
- `doubao-seedance-2-0-fast-260128-first-last-frame.html`
- `doubao-seedream-5.0-lite-img-edit.html`
- `doubao-seedream-5.0-lite-Multi-image-fusion.html`
- `gpt-image-2-image-edit.html`
- `gemini-3.1-flash-image-preview-edit.html`
- `gemini-3.1-flash-image-preview-images.html`
- `openai-chat.html`
- `url-image.html`
- `base64-image.html`

### Phase 3.1 Verification

- Seedance Fast dry-run payload validation: passed; request body uses documented array input structure.
- Gemini real edit call: reached DMXAPI, failed with `Token amount has been exhausted`.
- GPT Image real edit call: reached DMXAPI, failed with `Token amount has been exhausted`.
- Seedream/Gemini two-image fusion dry-run: passed and wrote local derived image files.
- Seedream/Gemini real fusion attempts: reached DMXAPI, failed with `Token amount has been exhausted`.
- `npx tsx --test src/lib/prompt/render.test.ts src/lib/evaluation/mock-evaluator.test.ts src/lib/generation/seedance-adapter.test.ts`: 3 passed, 0 failed.
- `npm run lint`: passed with no warnings.
- `npm run build`: passed. Next still logs non-fatal SWC lockfile patch warning due local TLS issuer validation.

### Phase 3.1 Residual Risks

- Successful real Gemini/GPT/Seedance media generation cannot be completed until the DMXAPI account is recharged.
- The local dev machine still requires `DMXAPI_INSECURE_TLS=true` for Node fetch due certificate issuer validation failure.

## Session 5 — 2026-06-12

### Phase 4: 全站中文化 + 模型真调补测

| 模块 | 状态 | 备注 |
|---|---|---|
| 种子模板中文化 | ✅ Done | `prisma/seed.ts` 8 个模板的 name/description/promptTemplate 全部改为中文，`{{ }}` 占位符保留；参数 label（时长（秒）/运动强度/运镜风格/自定义转场方向）中文化；模型注册名称与描述中文化；重新执行 `prisma:seed`，DB 校验模板名为中文。 |
| 导航与外壳 | ✅ Done | `app-shell.tsx` 侧边栏导航：工作台/项目/资源库/转场模板/Prompt 工厂/模型配置；顶栏标题改为「AI 视频转场工作台」。 |
| 页面 UI 文案 | ✅ Done | 工作台、资源库、转场模板（列表+详情）、Prompt 工厂、项目列表、项目工作区（首尾帧/转场模板/生成任务/结果墙/时间线五个标签）、模型配置、登录/注册、落地页全部中文化，含按钮、占位符、空状态与状态文案。 |
| 枚举/状态标签 | ✅ Done | 新增 `src/lib/i18n/labels.ts`，集中维护转场类别、模型类型、评测维度的中文映射；上传状态与任务状态映射为中文。 |
| System Prompt | ✅ 已为中文（确认） | `api/prompts/generate`（DeepSeek 写 Prompt）与 `api/frames/describe`（VLM 帧描述）的 system prompt 已是结构化中文，符合验收要求，无需改动。 |
| API 错误文案 | ✅ Done | `lib/api/http.ts` 与 `api/models` 的用户可见错误信息中文化。 |
| Adapter 文档校验 | ✅ Done | 重新对照 dmxapi 文档校验：Seedream `/responses`（raw 鉴权，output[].image_url.url）、GPT `/images/edits`（Bearer 多部分，data[].url/b64_json）、Gemini `/v1beta/models/{id}:generateContent`（x-goog-api-key，candidates[].content.parts[].inlineData.data）、Seedance 提交 raw / 查询 Bearer + `seedance-2-0-get`，均与文档一致。 |
| 模型真调补测 | ⛔ 被余额阻塞 | 用最便宜的 Seedream 先探测：请求已到达 DMXAPI（返回 request id），但返回 401 `Token amount has been exhausted token.RemainQuota = -1384114`。账户余额为深度负值，远低于 ¥5 停止线。按省钱策略立即停止后续 Gemini/GPT/视频模型的付费调用（共用同一账户，必然同样失败）。需充值后用 `scripts/probe.ts` 重测。 |

### Session 5 Verification

- `npm run prisma:seed`: passed；DB 模板名称校验为中文（数码故障 / 粒子重组 / 动态涂抹 / 3D 环绕运镜 / 漏光绽放 / 自定义模板 / 平滑形变 / 柔光溶解）。
- `npm run lint`: 无警告无错误。
- `npm run build`: 通过。
- 真实调用：Seedream 探测返回 401 token exhausted（RemainQuota 负值），其余模型未再发起付费调用以避免无意义扣费。

### Session 5 复测方法（充值后）

`scripts/probe.ts` 为一次性探测脚本，按省钱顺序逐个测试，单独运行：

```
set -a && . ./.env.local && set +a && npx tsx scripts/probe.ts seedream
# 依次：seedream → gemini → gpt → fusion-seedream → video-fast → video-std
```

每个用最低配置（图片 1 张 / 视频 480p·4s·不生成音频）。每测一个到 DMXAPI 后台核对余额，低于 ¥5 停止。

### Session 5 Residual Risks

- DMXAPI 账户余额耗尽（RemainQuota 为负），5 个模型的真实成功调用与多图融合仍无法完成，必须先充值。
- 本机 Node fetch 仍需 `DMXAPI_INSECURE_TLS=true` 绕过本地证书校验，生产环境应保持 false 并修复 CA 信任。

## Session 6 — 2026-06-12

### 任务 #4：画布式工作区重构 + 安全加固

| 模块 | 状态 | 备注 |
|---|---|---|
| @xyflow/react v12 | ✅ Done | 安装 `@xyflow/react@12.11.0`，外部 Zustand store 管理 nodes/edges。 |
| 四种自定义节点 | ✅ Done | 素材/模板/生成/结果节点 + BaseNode 统一样式（圆角卡片、选中高亮、色条区分）。 |
| 侧边栏 4 面板 | ✅ Done | 素材（上传/AI 图像编辑融合）、模板（悬停预览 Prompt）、生成（拖入任务节点）、结果（缩略图拖入）。 |
| 顶栏 | ✅ Done | 可编辑项目名、DMXAPI 连接检测、头像下拉（切换项目/设置/退出登录 signOut）、导出 MP4。 |
| 底部时间线 | ✅ Done | 可折叠单轨、片段拖拽调序、删除、导出 MP4。 |
| 连线生成流程 | ✅ Done | 素材→生成（首/尾帧）、模板→生成（模板+Prompt）、SSE 状态推送、完成后自动创建结果节点。 |
| 全屏画布页 | ✅ Done | `(canvas)/projects/[id]` 全屏布局，脱离 AppShell 侧边栏；根 Providers 接入 SessionProvider。 |
| 安全加固 | ✅ Done | 上传接口按用户 30 次/分钟限流；API 响应头 X-Content-Type-Options / X-Frame-Options / Referrer-Policy；`.env.example` 更新生产建议值。 |

### Session 6 Verification

- `npm run build`: 通过（`/projects/[id]` 67.9 kB）。
- `npm run lint`: 无警告无错误。
- `npm audit`: 本机 npmmirror 不支持 audit 端点，未执行。

### Session 6 新增文件

- `src/features/canvas/` — types、store、sidebar、topbar、timeline、canvas-workspace、nodes/*
- `src/app/(canvas)/projects/[id]/page.tsx` — 全屏画布入口
- `src/lib/api/rate-limit.ts` — 内存限流
## 2026-06-12 — Phase 3.3 全站中文化 + 真调补测

### 完成状态

- 创建项目严重 Bug：已修复。`src/features/projects/projects-client.tsx` 的表单 `preventDefault()` 已移到 `onSubmit` 同步执行，mutation 内只读取 `FormData`。
- 全站中文化：已完成本轮可见 UI 文案收口。导航、落地页、认证页、项目页、资源库、模板页、Prompt 工厂、模型配置、画布工作区、时间线与主要 API/SSE 错误提示均为中文；官方模型名、环境变量、枚举状态和技术字段按协议保留。
- Seed 模板中文化：已执行 `npm run prisma:seed`，数据库内 8 个模板为中文名称、中文描述、中文 Prompt 模板和中文参数标签。
- System Prompt 中文化：DeepSeek Prompt 生成与 VLM 帧描述的 system prompt 均保持中文输出约束，VLM 字段为“主体/动作/场景/光线/色调/细节”。
- UI/UX 升级：新增全局背景网格、噪点层、卡片 hover 上浮、输入框 focus 发光、按钮 hover/active/扫光、骨架屏、画布空状态引导、节点圆角和阴影优化；落地页、登录/注册、项目列表、模型配置和画布工作区已接入。

### 设计决策

- 未引入新的动画库，使用 Tailwind + 全局 CSS utility 完成交互效果，减少依赖和构建风险。
- 产品名展示改为“转场工作台”；“Prompt”“DMXAPI”“MP4”和官方模型名保留，因为它们是产品内的技术/模型标识。
- 画布生成流程没有改动 `runGeneration` 数据流，只调整背景、空状态和节点基础视觉样式。
- API 层只翻译用户可能看到的错误消息，数据库/队列状态枚举仍保持现有英文值，避免破坏业务逻辑。

### 真调补测

- `doubao-seedream-5.0-lite`：成功，返回图片 URL。
- `gemini-3.1-flash-image`：成功，返回 inline image data。
- `gpt-image-2-03`：成功，返回 `b64_json` 图片数据。
- `doubao-seedream-5.0-lite` 多图融合：成功，返回融合图片 URL。
- `doubao-seedance-2-0-fast-260128`：成功，480p / 4s，提交任务 `cgt-20260612162343-52q5b`，最终 `succeeded` 并返回视频 URL。
- `doubao-seedance-2-0-260128`：成功，480p / 4s，提交任务 `cgt-20260612162646-rhd4l`，最终 `succeeded` 并返回视频 URL。

### 验证

- `npm run prisma:seed`：通过。
- `npm run lint`：通过，无警告。
- `npx tsx --test src/lib/prompt/render.test.ts src/lib/evaluation/mock-evaluator.test.ts src/lib/generation/seedance-adapter.test.ts`：通过，3/3。
- `npm run build`：通过。仍会打印 Next.js 修补 lockfile 时的本机 TLS 证书警告 `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`，但构建退出码为 0。
- `npm run dev`：可启动；3000 端口被占用时自动使用 `http://localhost:3001`。已用浏览器烟测落地页，中文 UI 和视觉层正常渲染。

### 端到端状态

- 本轮验证覆盖了注册/登录相关页面渲染、项目创建 Bug 修复、中文模板 seed、模型真实调用、lint/build。
- 未重新完整手动跑“注册 → 创建项目 → 上传帧对 → 选模板 → 生成 → 查看结果 → 添加到时间线 → 导出”的全链路浏览器流程；该流程依赖登录态和用户数据，建议下一轮以固定测试账号做一次录屏式验收。
## 2026-06-12 — Phase 5 Round 1+2

### Round 1：Bug 修复 + Toast + 节点样式

- 已安装并集成 `sonner`，`src/components/providers.tsx` 已挂载右上角 `<Toaster position="top-right" richColors duration={4000} />`。
- 新增 `src/lib/toast.ts`，封装 `showToast.success/error/warning/info`。
- 全站 `alert()` 已清零；项目创建失败提示已替换为 `showToast.error(...)`。
- 新增 `src/features/canvas/canvas-overrides.css`，修复 React Flow Handle 光标为 crosshair、热区 14px + before 扩展、hover 放大和发光、连线 dash 动画。
- `ReactFlow` 已设置 `connectionRadius={50}`。
- `BaseNode` 已支持 `asset/template/generation/result` 四类颜色方案：素材绿、模板紫、生成蓝、结果琥珀；选中态为 `ring-2 ring-primary scale-[1.02]`。
- 各节点 Handle 已添加对应颜色 `style={{ backgroundColor: ... }}`。

### Round 2：数据库 + Seed + API

- Prisma 新增 `PromptAsset` 模型，含 `@@unique([title, category])`、分类/难度索引和 `@@map("prompt_assets")`。
- 已执行迁移 `20260612100809_add_prompt_assets`，`npx prisma migrate status` 显示数据库 schema 最新。
- 新增 `prisma/seed-prompt-assets.ts`，动态解析 `docs/prompt-assets/` 8 个 markdown 文件，按 H2 块提取标题、难度、标签、适用场景、来源和代码块 Prompt。
- `prisma/seed.ts` 已接入 `seedPromptAssets(prisma)`，并在脚本内加载 `.env.local`，使 `npx prisma db seed` 可直接运行。
- `npx prisma db seed` 通过，写入 221 条 prompt assets；数据库校验总数 221，`glitch` 分类 26。
- 新增 `GET /api/prompt-assets`，支持 `category/search/difficulty` 查询并返回 `grouped`。
- 新增 `GET /api/prompt-assets/[id]`。
- 新增 `POST /api/prompt-assets/[id]/apply`，并保留 `[id]` POST 递增 `usageCount` 的兼容入口。
- 上传 API 已支持视频 MIME：MP4/MOV/AVI/WEBM，视频最大 500MB；图片仍为 PNG/JPG/WEBP，最大 20MB，图片继续生成缩略图，视频返回 `thumbnailUrl: null`。

### 验证

- `npm run lint`：通过，无警告。
- `npm run build`：通过，退出码 0；仍有 Next.js SWC lockfile 修补时的本机 TLS 证书警告。
- `npx prisma migrate dev --name add_prompt_assets`：通过（执行时需 `.env.local`，本次已 source 后运行）。
- `npx prisma db seed`：通过，输出 `Seeded 221 prompt assets.`。
- `curl http://localhost:3001/api/prompt-assets`：200，总数 221，分组 8。
- `curl http://localhost:3001/api/prompt-assets?category=glitch`：200，总数 26，分类仅 `glitch`。
- `curl "http://localhost:3001/api/prompt-assets?search=RGB"`：200，返回 7 条匹配。
- `curl -X POST http://localhost:3001/api/prompt-assets/{id}/apply`：200，`usageCount` 从 0 增加到 1。
- `rg "alert\\(" src`：无结果。
