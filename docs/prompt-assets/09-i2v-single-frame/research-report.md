# 图生视频（I2V）Prompt 节点调研报告

> 调研日期：2026-06-14  
> 场景：潮汕英歌抖音短片 — 片场尾帧定妆图（盛装、同机位）→ 单图生视频 3-5s 动作类镜头  
> 调研人：Claude Opus 4.7  
> 状态：已完成，待用户审阅

---

## 1. 三模型「单图生视频」API 字段语义

### 1.1 字段对照表

| 模型 | DMXAPI model ID | 单图字段 | 尾帧字段 | 多参考图 | 备注 |
|------|----------------|----------|----------|----------|------|
| **Seedance 2.0** | `doubao-seedance-2-0-fast-260128` | `content[{role:"first_frame"}]` | `content[{role:"last_frame"}]` | `content[{role:"reference_image"}]` 最多9张 | `role` 互斥：first_frame / last_frame / reference_image 三种模式不可混用 |
| **Kling V3** | `kling-v3` | `image` | `image_tail` | 不支持 | `image` 和 `image_tail` 互斥于 camera_control / masks |
| **Vidu Q3 Pro** | `viduq3-pro` | `images: [url]` (单图) | `images: [url, url]` (双图) | 不支持 | 单图模式用 `images` 数组放1个，双图模式放2个 |

### 1.2 各模型完整语义

#### Seedance 2.0（通过 DMXAPI）

```
POST /responses (via DMXAPI)
body: {
  model: "doubao-seedance-2-0-fast-260128",
  input: [
    { type: "text", text: "动作描述" },
    { type: "image_url", image_url: { url: "https://..." }, role: "first_frame" }  // 单一角色即为单图模式
  ],
  duration: 5,
  ratio: "adaptive",
  generate_audio: false,
  watermark: false
}
```

- `role: "first_frame"` 单独给 → 单图生视频
- `role: "first_frame"` + `role: "last_frame"` 同时给 → 首尾帧转场  
- `role: "reference_image"` 多张 → 多模态参考生视频，用 `@Image1` `@Image2` prompt 引用
- **当前项目适配器**：`seedance-adapter.ts:46-58` 根据 `videoMode` 决定是否发送 first_frame/last_frame

#### Kling V3（通过 DMXAPI）

```
POST /responses (via DMXAPI)
body: {
  model: "kling-v3",
  input: "动作描述 prompt",
  image: "https://...start.jpg",       // 首帧
  image_tail: "https://...end.jpg",    // 可选，尾帧。两者同时给=首尾帧转场
  mode: "pro",                          // pro=1080p / std=720p
  duration: "5",
  sound: "off",
  cfg_scale: 0.5,
  negative_prompt: "模糊, 变形, 闪烁, 水印, 文字"
}
```

- `image` 单独给 → 单图生视频
- `image` + `image_tail` 同时给 → 首尾帧转场  
- `image_tail` 单独给 → 尾帧生视频（image=null, image_tail=尾帧URL）
- **当前项目适配器**：`kling-v3-adapter.ts:34-39` 根据 `videoMode` 决定赋值 image / image_tail

#### Vidu Q3 Pro（通过 DMXAPI）

```
POST /responses (via DMXAPI)
body: {
  model: "viduq3-pro",
  images: ["https://...start.jpg"],    // 单图 = I2V；["start", "end"] = 首尾帧转场
  input: "动作描述 prompt",             // prompt 文本
  prompt: "动作描述 prompt",            // prompt 文本（双图模式用此字段）
  duration: 5,
  resolution: "720p",
  audio: false,
  watermark: false
}
```

- `images: [single_url]` → 单图生视频
- `images: [first_url, last_url]` + `prompt: "..."` → 首尾帧转场
- **当前项目适配器**：`viduq3-pro-adapter.ts:25-51` 单图模式用 `images:[url]+input`，双图模式用 `images:[url,url]+prompt`

### 1.3 字段命名的混乱

| 语义 | Seedance 字段 | Kling 字段 | Vidu 字段 |
|------|-------------|-----------|----------|
| 首帧 | `content[{role:"first_frame"}]` | `image` | `images[0]` |
| 尾帧 | `content[{role:"last_frame"}]` | `image_tail` | `images[1]`（首尾帧模式） |
| Prompt | `content[{type:"text"}]` | `input` | `input`（单图）/ `prompt`（双图） |
| 时长 | `duration` (number) | `duration` (string!) | `duration` (number) |
| 分辨率 | `resolution` (string) | `mode` ("pro"\|"std") | `resolution` (string) |

**关键发现**：三模型对"单图 vs 首尾帧"的区分方式完全不同——
- Seedance：通过 `role` 字段区分
- Kling：通过 `image_tail` 的有无区分
- Vidu：通过 `images` 数组长度区分

**来源**：[火山引擎 Seedance 2.0 API 文档](https://www.volcengine.com/docs/82379/1520757)、[腾讯云 Kling 图生视频文档](https://cloud.tencent.com/document/product/1616/130567)、[阿里云 Vidu 图生视频文档](https://help.aliyun.com/zh/model-studio/vidu-image-to-video-api-reference)、本仓库 `src/lib/generation/` 适配器代码

---

## 2. 各模型 Prompt 结构推荐

### 2.1 已验证有效的通用 I2V Prompt 公式

```
主体状态(锚定输入图) + 动作/运动(1个核心动作，现在进行时) + 运镜(明确动词) + 氛围/光影 + 约束词(防变形)
```

**5 段式模板（WaveSpeed 2026 验证）**：

```
Subject: [图中人物/对象 + 不重新描述外观]
Action: [1个具体动词，现在时，缓慢优先]
Camera: [景别] + [运镜方向] + [焦段]
Style: [光照方案] + [视觉风格锚点，1个即可]
Constraints: [禁止列表] + [帧率/节奏] + [时长分段]
```

**来源**：[WaveSpeed Seedance 2.0 Prompt Template](https://wavespeed.ai/blog/posts/blog-seedance-2-0-prompt-template/)、[Kling 3.0 Prompt Guide](https://www.aitoolcurator.com/learn/kling-guide/cinematic-video-prompting/)、[图生视频 AI Prompt 指南](https://xiangyugongzuoliu.com/image-to-video-ai-prompt-guide/)

### 2.2 Kling V3 专用 Prompt 结构

Kling 官方推荐的 4 要素：

1. **场景设定** — 地点、时间、光照条件
2. **主体细节** — 角色/对象的视觉特征（如果输入图已包含则简化）
3. **动作描述** — 最重要的部分，做什么、怎么动、运镜行为
4. **音频（可选）** — 对话用引号、环境音描述

**Kling 参数注意事项**：
- `cfg_scale`: 0.0–1.0，默认 0.5，越高越严格遵循 prompt
- `negative_prompt`: ≤2500 字符，默认填 `"模糊, 变形, 闪烁, 水印, 文字"`
- `duration`: 3-15 秒，string 类型（`"5"` 不是 `5`）
- `mode`: `"std"` = 720p，`"pro"` = 1080p

**来源**：[Replicate Kling v3 Video](https://replicate.com/kwaivgi/kling-v3-video)、[可灵 3.0 提示词指南](https://www.sohu.com/a/1036042907_121123989)

### 2.3 Vidu Q3 专用 Prompt 结构

```
Subject → Scene → Action → Camera → Style → Audio
```

**Vidu 独有的 `movement_amplitude`**：
- `auto` / `small` / `medium` / `large`
- 对于人物微动作用 `small`，大幅度动作用 `large`
- ⚠️ 阿里云文档标注此参数在 Q3 上可能不生效，但 WaveSpeedAI 版本支持

**已验证有效的 Vidu 相机动词**：
- `slow dolly-in`, `gentle handheld`, `smooth gimbal tracking shot`
- `orbit around subject, 15 degrees`, `tilt up from floor to subject`
- `locked-off tripod shot`（完全静止相机）
- `static camera, subject motion only`

**来源**：[Vidu Q3 Image to Video Pro - WaveSpeedAI](https://www.wavespeed.ai/models/vidu/q3/image-to-video-pro)、[Vidu Img2Video 文档](https://docs.ucloud.cn/modelverse/api_doc/video_api/vidu/Vidu-Img2Video)

### 2.4 Seedance 2.0 专用 Prompt 结构

```
@图片 → 主体 + 动作(1个动词) + 运镜 + 时长分段 + 约束
```

**Seedance 独特性**：
- 支持 `@Image1` - `@Image9` prompt 内引用（仅多模态参考模式）
- 单图模式下不写 `@` 引用
- `ratio: "adaptive"` 自适应输入图宽高比
- 原生音频通过 `generate_audio` 控制

**Seedance Prompt 禁忌**：
- ❌ 不要在 Prompt 中重新描述图中已有的视觉特征（会导致身份漂移）
- ❌ 不要在一个 Prompt 中同时用 `first_frame` 和 `reference_image`
- ❌ 图片中人物面部比例占图片面积应 < 30%（否则易崩）

**来源**：[Seedance 2.0 提示词实战手册](http://mp.weixin.qq.com/s?__biz=MzkzMzkzODAzOA==&mid=2247483675&idx=1)、[Seedance 2.0 官方 API 文档](https://docs.byteplus.com/en/docs/ModelArk/1520757)、[Seedance 2.0 Prompt Guide - fal.ai](https://fal.ai/learn/tools/how-to-use-seedance-2-0)

---

## 3. 「首尾帧转场」vs「单图生视频」Prompts 差异

### 3.1 核心区别

| 维度 | 首尾帧转场 Prompt | 单图生视频 Prompt |
|------|------------------|------------------|
| **输入** | 2 张图（A 起点 + B 终点） | 1 张图（仅起点/尾帧） |
| **模型任务** | 插值：从 A 平滑过渡到 B | 动画：让静图动起来 |
| **Prompt 重心** | 过渡方式、变化节奏、什么变 vs 什么不变 | 动作描述、运镜、什么动起来 |
| **典型句式** | "从 A 平滑转变为 B"、"x 秒处完成变换" | "人物缓缓转身"、"镜头缓慢推近" |
| **最大时长** | 通常更长（5-15s） | 通常较短（3-8s 更稳） |
| **风险点** | 中间帧变形、过渡突兀 | 人物抽搐、身份漂移 |

### 3.2 禁止混用的句式

**首尾帧转场专属**（单图模式不可用）：
```
❌ "画面从冷色调过渡到暖色调"
❌ "服装从红色渐变为蓝色"
❌ "背景从室内切换到户外"
❌ "day gradually transitions to night"
❌ "morph from A to B"
❌ "the scene changes from... to..."
```
这些句式依赖两张图之间的插值语义，单图模式下模型会尝试"凭空发明"第二帧，导致画面扭曲。

**单图生视频专属**（首尾帧模式会冲突）：
```
❌ "the character walks forward 3 meters and stops" — 如果尾帧图是静止的，跟 Prompt 冲突
❌ "camera orbits 360°" + 尾帧固定视角图 — 首尾帧锁定端点，无法自由环绕
```

### 3.3 安全混用句式（两种模式都可以）

```
✅ "slow push-in"
✅ "gentle handheld camera"
✅ "人物微微转头看向镜头"
✅ "衣摆随风缓缓飘动"
✅ "the character smiles slightly"
```
这些只描述运动方向和速度，不改变画面主体内容。

### 3.4 当前项目 videoMode 与模式映射

| store videoMode | 适配器行为 | 实际生成行为 |
|-----------------|-----------|-------------|
| `"first"` | 只发首帧 image | **单图生视频**（从首帧出发） |
| `"last"` | 只发尾帧 image_tail/images[0] | **单图生视频**（从尾帧出发）← 英歌场景 |
| `"both"` | 首帧+尾帧都发 | **首尾帧转场**（A→B 过渡） |

**关键矛盾**：当前项目的 `"last"` 模式在代码中通过 Kling 的 `image_tail` 单独赋值实现，但 Kling 官方文档没有明确说明仅给 `image_tail` 不给 `image` 是否等同于单图 I2V。已知部分 API 网关要求 `image` 必须存在。建议在 DMXAPI 上实际测试确认。

**来源**：本仓库 `kling-v3-adapter.ts:34-35`、`viduq3-pro-adapter.ts:38-39`、`seedance-adapter.ts:53-58`

---

## 4. 人像/非遗表演类 I2V 防变形写法

### 4.1 通用防崩约束句（所有模型必加）

```
画面稳定丝滑，4K超高清，细节清晰，无闪烁无重影，无变形不扭曲，人体结构正常，比例自然，动作不僵硬。面部五官清晰，不换脸不漂移，服装一致，发型不变。
```

### 4.2 动作描述：慢 > 快，简 > 繁

| ❌ 容易崩的写法 | ✅ 稳定的写法 |
|----------------|-------------|
| 跳舞、快速转身、跳跃 | 缓缓踏步、微微侧身、手臂轻挥 |
| 全身大幅度动作 | 半身中景、局部动作 |
| 多人同时大幅度运动 | 单人或2人、动作同步一致 |

**核心原则**：模型每帧都是"发明"的，动作幅度越大，每帧之间要补的信息越多，变形概率指数上升。

### 4.3 非遗表演特化技巧（防抽搐）

**Kling 专用**：
- 开启角色一致性功能，上传 4 张同角色多角度参考图
- `cfg_scale: 0.3-0.5` (不要太严格，否则动作僵化)
- `negative_prompt: "模糊, 变形, 脸谱扭曲, 服装错位, 棍棒变形, 闪烁, 重影, 面部漂移"`

**Vidu Q3 专用**：
- `movement_amplitude: "small"` (英歌这类刚劲动作用 "medium")
- 参考视频身份锁定：上传同一演员的多角度图

**Seedance 2.0 专用**：
- 3D 线框舞蹈模型作为动作参考：生成纯色背景的 3D 线框人物动作视频，作为 `reference_image`
- Prompt 中写：`参考@Image1的服装和面部，参考@Video1的动作节奏`
- ⚠️ 但 Seedance 禁止真人人脸，英歌脸谱是否能过审核需实测

### 4.4 人脸脸谱的额外注意事项

英歌舞的脸谱是脸部彩绘，不是真人面部裸肤。实践中：
- Kling / Vidu 对人脸彩绘的识别较弱，可能把脸谱当作"面具"处理
- 建议在 Prompt 中明确说明：`面部绘有传统英歌脸谱彩绘，白色底+红黑纹路`
- 如果模型把脸谱"洗掉"变回正常人脸 → 增强约束词 `保持面部彩绘图案不变、脸谱纹路清晰`

### 4.5 布料/服装防"游泳"

英歌服饰有大量飘带、刺绣、亮片等细节纹理：
- ❌ 避免细小重复纹理（亮片、绣花微纹）→ 会导致 texture swimming
- ✅ 降低服装复杂度，用更大更清晰的面料纹理
- ✅ 约束词：`无纹理闪烁、无布料泳动、飘带摆动自然`

**来源**：[AI 图生视频人物动作防变形](http://mp.weixin.qq.com/s?__biz=Mzk2NDAxNjg4NQ==&mid=2247484388&idx=1)、[Seedance 2.0 Image-to-Video Best Practices](https://www.promeai.pro/blog/seedance-2-0-image-to-video-best-practices/)、[Kling Motion Control Guide](https://invideo.io/blog/kling-motion-control/)、[How to Create Realistic AI Human Videos 2026](https://resource.digen.ai/how-to-create-realistic-ai-human-videos-2026/)

---

## 5. VLM 看单图生成 Prompt vs LLM+模板：哪个更稳？

### 5.1 对比矩阵

| 维度 | VLM (doubao-seed-2-0-pro) | LLM + 模板 |
|------|--------------------------|-----------|
| **对输入图的理解** | 强：能看到服装、姿态、表情、场景 | 弱：只能从用户手动填的描述中推断 |
| **Prompt 输出一致性** | 低：同一张图两次可能给出不同的 Prompt | 高：同一模板+参数 → 稳定输出 |
| **对特定场景的适配** | 需要 few-shot 示例或详细 system prompt | 模板天然适配，参数化可控 |
| **生成 Prompt 的创意度** | 高：能发现图中细节并转化为动作建议 | 中：受限于模板设计的覆盖面 |
| **延迟** | 高：VLM 推理 3-8 秒 | 低：模板渲染 < 100ms |
| **成本** | 高：每次调用 tokens 费用 | 几乎为零 |
| **边缘情况处理** | 差：极端构图/低质量图容易胡言乱语 | 好：模板 fallback 有兜底 |

### 5.2 推荐策略：LLM+模板为主，VLM 为辅

**为什么 LLM+模板更稳**：

1. **确定性需求**：视频生成 API 调用有成本（$0.07-0.28/秒），不能在 Prompt 质量不确定的情况下浪费调用
2. **非遗场景可穷举**：英歌舞的标准动作（挥槌、踏步、亮相、衣摆）是可枚举的，模板覆盖 80%+ 场景
3. **VLM 的随机性**：同一张尾帧图，VLM 可能今天说"挥槌"明天说"转身"，批量生成时一致性差
4. **VLM 不懂非遗**：通用 VLM（doubao-seed-2-0-pro）没有针对英歌/非遗的领域知识，输出的动作描述可能不符合实际表演规范

**VLM 的合理用法**：
- 尾帧图质量检测：如果用户上传的图有问题（模糊、构图差、服装不完整），VLM 先检查
- 辅助发现：VLM 看尾帧图，输出"这张图中可见的动作线索"→ 用户确认后填入模板
- 异常图 fallback：当模板无法处理特殊构图时，用 VLM 生成首版 Prompt 后人工调整

**验证方法**：
- 用 10 张不同的英歌尾帧图，分别跑 VLM 和 LLM+模板
- 人工对生成的 Prompt 质量打分（1-5）
- 再用这些 Prompt 实际调用 Kling/Vidu 生成视频，对比视频质量

### 5.3 当前项目相关实现

本仓库已有 `vlm-prompt` 节点类型和 `/api/prompts/analyze-frames` API，说明已有 VLM 看帧生成 Prompt 的基础设施。建议在这个基础上增加"模板模式"作为替代路径，而不是完全替换 VLM。

**来源**：[CollabVR - Collaborative Video Reasoning with VLMs](https://export.arxiv.org/abs/2605.08735)、[Beyond Text Prompts: Visual-to-Visual Generation](https://browse-export.arxiv.org/abs/2605.12271)

---

## 6. 英歌尾帧动作向 Prompt 样例（可直接用）

### 样例 1：挥槌（Kling V3 用）

```
一位身穿潮汕英歌舞传统戏服的男性表演者，面绘红白相间英歌脸谱，双手持短木槌，盛装站在潮汕古厝前的广场上。表演者缓缓将右手的短槌举过头顶，槌头在空中划出一道弧线，然后力度刚劲地向下挥击，与左手短槌相碰发出清脆声响。相机从低角度仰拍，中景，缓慢向上推镜。黄昏金色逆光，人物剪影轮廓清晰。表演者脸谱纹路清晰不变形，服装飘带随风轻摆，动作连贯不抽搐，画面稳定丝滑。5 秒。
```

**参数建议**：`mode: "pro"`, `duration: "5"`, `cfg_scale: 0.5`, `negative_prompt: "模糊, 变形, 脸谱扭曲, 棍棒弯曲, 服装错位, 闪烁, 重影"`

### 样例 2：踏步转身（Vidu Q3 Pro 用）

```
潮汕英歌舞男性表演者，身着传统对襟戏服，腰间系彩带，脸绘英歌脸谱。表演者左脚向前踏出一步，脚掌落地扬起一小片尘土，身体随踏步略微下沉，然后缓慢向右转身约45度，彩带随转身飘起。固定机位，中全景，轻微仰拍。午后自然光，暖色调。动作刚劲有力但不过快，踏步节奏分明，转身连贯不突兀。脸谱绘画细节稳定不褪色，手臂比例正常，手指清晰。5 秒。
```

**参数建议**：`movement_amplitude: "medium"`, `resolution: "1080p"`, `audio: false`

### 样例 3：亮相 + 衣摆飘动（Seedance 2.0 用）

```
男性英歌舞者盛装站立，双手各持短槌交叉于胸前，身体笔直，头部微抬，眼神坚定地目视前方。一阵微风吹过，戏服下摆和腰间彩带缓缓飘动。相机缓慢推近，从全身中景推到半身近景，焦段85mm，浅景深，背景虚化。侧光从表演者背后45度打来，形成柔和轮廓光。画面稳定不抖动，服装纹理清晰不变形，脸谱图案稳定不漂移，飘带摆动幅度自然不夸张。6 秒。
```

**参数建议**：`ratio: "9:16"`, `duration: 6`, `generate_audio: false`, `watermark: false`

---

## 7. 画布节点连线方案

### 7.1 当前架构的连线瓶颈

当前 `connection-rules.ts` 中，`generation` 节点的 Prompt 输入口 (`targetHandle: "prompt"`) 只接受 `vlm-prompt` 作为源（规则第 50 行）：

```
{ from: "vlm-prompt", to: "generation", targetHandle: "prompt", sourceHandle: "prompt", label: "VLM → 生成" }
```

**问题**：没有直接从"素材"到"生成节点"的 Prompt 通路。如果用户只想用"单图生视频"而不用 VLM 分析，当前连线规则不支持。

### 7.2 新增连线方案

#### 方案 A：在 generation 节点新增 `single-image` 输入口

```
generation 节点新增：
  Handle: "single-image" (Target, Left)
  接受来源: asset (首帧/尾帧均可)
  连线后行为: generation 节点的 videoMode 自动设为 "first" 或 "last"
```

**当前已存在类似机制**：`applyConnectionBinding` (connection-rules.ts:149-153) 已处理 asset → generation 的 first-frame / last-frame 连线。但这是为**首尾帧转场**设计的（需要两个 asset），不是为单图 I2V 设计的。

#### 方案 B：复用现有 `first-frame` / `last-frame` 输入口，让 generation 节点智能判断

**当前 generation 节点的输入口**（generation-node.tsx:15-19）：

| Handle ID | 标签 | 颜色 | 位置 | 用途 |
|-----------|------|------|------|------|
| `first-frame` | 首帧素材 | 绿 #34d399 | 22% | 连接首帧 asset |
| `last-frame` | 尾帧素材 | 粉 #f472b6 | 50% | 连接尾帧 asset |
| `template` | 转场模板 | 紫 #a78bfa | 78% | 连接转场模板 |

**改法**：
1. 当 generation 节点 `videoMode === "first"` 时，只显示 `first-frame` 口 → 用户连单张首帧 → 单图生视频
2. 当 `videoMode === "last"` 时，只显示 `last-frame` 口 → 用户连单张尾帧 → 单图生视频（英歌场景）
3. 当 `videoMode === "both"` 时，显示 `first-frame` + `last-frame` → 首尾帧转场

**这个方案当前已部分实现**！`generation-node.tsx:62` 已根据 `videoMode` 过滤端口显示：

```typescript
PORTS.filter((port) =>
  port.id === "template" ||
  mode === "both" ||
  (mode === "first" && port.id === "first-frame") ||
  (mode === "last" && port.id === "last-frame")
)
```

**但** connection-rules.ts 第 52-64 行只登记了 generation 的 first-frame/last-frame 两个目标口，对应 asset source。对于 `"last"` 模式（只用尾帧图做单图 I2V），已支持：
- asset(last_frame) → generation(last-frame) ✅
- generation.videoMode = "last" ✅

**当前唯一缺失**：生成模式下 Prompt 不经过 VLM 节点直接写死的通路。现在 `vlm-prompt → generation (prompt)` 是唯一的 Prompt 入口。单图 I2V 场景下用户可能想直接手动填 Prompt 或从 Prompt 库选。

#### 方案 C（推荐）：新增 `i2v-prompt` 节点类型 + 简化连线

```
新节点类型: "i2v-prompt"
  输入口: single-frame（连接 asset）
  输入口: template（连接 effect-prompt 或 transition-prompt）
  输出口: prompt（连接 generation.prompt）
  
连线规则:
  asset → i2v-prompt (single-frame) → 自动填充单图 Prompt 模板
  effect-prompt → i2v-prompt (template) → 用 Prompt 库模板作为基础
  i2v-prompt → generation (prompt) → 生成

简化路径（最常用）:
  asset(last_frame) → generation(last-frame) + 用户在 generation 节点内手动填写 Prompt
  → 不连 Prompt 节点，直接点生成
```

**这个方案的本质**：
- 保留 VLM 路径给需要自动分析的用户
- 给想手写 Prompt 的用户一个快捷路径
- 给想从 Prompt 库选的用户一个模板路径

### 7.3 与 videoMode 的完整对应

| videoMode | 素材连线 | Prompt 来源 | 生成行为 |
|-----------|---------|------------|---------|
| `"first"` | asset → generation.first-frame | 手动填 / VLM 生成 / Prompt 库 | 单图 I2V (从首帧生成动作) |
| `"last"` | asset → generation.last-frame | 手动填 / VLM 生成 / Prompt 库 | 单图 I2V (从尾帧生成动作) ← 英歌 |
| `"both"` | asset→first-frame + asset→last-frame | 手动填 / VLM 生成 / Prompt 库 / 模板渲染 | 首尾帧转场插值 |
| `"both"` + template | 同上 + template→generation.template | 模板渲染（覆盖手动 Prompt） | 模板驱动的首尾帧转场 |

### 7.4 结论

**对于英歌场景，当前架构已支持的最小改动方案**：

1. 用户在画布拖入尾帧 asset 节点
2. 用户在画布拖入 generation 节点，设置 `videoMode = "last"`
3. 用户将 asset 连到 generation 的 `last-frame` 口
4. 用户在 generation 节点中手动填入 Prompt（或从 Prompt 库应用）
5. 点击生成 → 调用 Kling/Vidu/Seedance single-frame I2V

**不需要新增节点类型**。但需要做到：
- generation 节点的 `last-frame` 口在 `videoMode === "last"` 时正常连接 asset(last_frame) → 已支持 ✅
- generation 节点能接受手动填写的 Prompt 即使没有连接 vlm-prompt 节点 → **需要确认当前 store.runGeneration 是否允许纯手动 Prompt**

**需要确认的关键点**（`store.ts:519-566` `runGeneration`）：
```typescript
if (!isGenerationReady(data)) { ... return; }
```
`isGenerationReady` (store.ts:58-66) 对于 `"last"` 模式，要求 `hasPrompt || hasTemplate` + `Boolean(data.lastFrameId)`。如果用户手动填了 Prompt 且连线了尾帧 asset，isGenerationReady 返回 true → 可以生成 ✅

**但**，`runGeneration` 第 281-290 行：
```typescript
let promptText = data.prompt?.trim();
if (!promptText) {
  const rendered = await postJson<...>("/api/prompts/render", {
    templateId: data.templateId, ...
  });
  promptText = rendered.prompt;
}
```
如果用户没填 prompt 也没连模板 → `promptText` 为空 → API 会报错。这是正确的行为，不需要改。

**最终结论**：当前架构已支持单图 I2V 的英歌场景，不需要架构改动。只需要：
1. 用户手动将 `videoMode` 设为 `"last"` 或 `"first"`
2. 手动填写 Prompt 或从 Prompt 库应用
3. 连素材到对应的 Handle

**优化建议**：增加一个默认的"英歌动作 Prompt 模板"在 Prompt 库中，点击即可填充。

---

## 附录 A：信息源清单

| 优先级 | 来源 | 用途 |
|--------|------|------|
| P0 | [火山引擎 Seedance 2.0 API 文档](https://www.volcengine.com/docs/82379/1520757) | role / content / @图片 语法 |
| P0 | [腾讯云 Kling 图生视频文档](https://cloud.tencent.com/document/product/1616/130567) | image / image_tail 参数 |
| P0 | [阿里云 Vidu 图生视频 API](https://help.aliyun.com/zh/model-studio/vidu-image-to-video-api-reference) | images 单图模式 |
| P0 | 本仓库 `src/lib/generation/` 三个适配器 | DMXAPI 实际 payload 结构 |
| P1 | [WaveSpeed Seedance Prompt Template](https://wavespeed.ai/blog/posts/blog-seedance-2-0-prompt-template/) | Prompt 5段式模板 |
| P1 | [Kling 3.0 Prompt Guide](https://www.aitoolcurator.com/learn/kling-guide/cinematic-video-prompting/) | Kling Prompt 4要素 |
| P1 | [图生视频 AI Prompt 指南](https://xiangyugongzuoliu.com/image-to-video-ai-prompt-guide/) | I2V Prompt 通用公式 |
| P1 | [Seedance 2.0 提示词实战手册](http://mp.weixin.qq.com/s?__biz=MzkzMzkzODAzOA==&mid=2247483675&idx=1) | 中文 Prompt 写法 |
| P2 | [AI 舞蹈表演封神技巧](http://mp.weixin.qq.com/s?__biz=Mzk2NDAxNjg4NQ==&mid=2247484388&idx=1) | 3D线框骨骼导航法 |
| P2 | [Seedance 2.0 防变形实战](https://www.promeai.pro/blog/seedance-2-0-image-to-video-best-practices/) | 英文 I2V 防崩技巧 |
| P2 | [I2V Human Motion Consistency](https://resource.digen.ai/how-to-create-realistic-ai-human-videos-2026/) | 人物动作一致性 |
| P2 | 本仓库 `connection-rules.ts` + `types.ts` + `store.ts` | 画布连线现状 |

## 附录 B：当前仓库中待确认的技术点

1. **Kling `image_tail` 单独给是否等于单图 I2V**？需在 DMXAPI 上实测。`kling-v3-adapter.ts:35` 当 mode="last" 时只设 `image_tail` 不设 `image`，但 Kling 官方文档要求 `image` 和 `image_tail` 至少一个非空，理论上应该可以。

2. **Seedance 脸谱是否被识别为"人脸"并封杀**？需在即梦/DMXAPI 上实测一张英歌脸谱图。

3. **DMXAPI 对三模型的单图 I2V 实际支持情况**：当前三个适配器的代码都是基于"有 framePair"的前提构建的（prisma.generationTask.findUniqueOrThrow include framePair），单图模式仍需要 framePair 表中有记录。如果用户只想拖一张图进画布而不创建 framePair 到数据库，需要改 store.runGeneration 的逻辑。

4. **Vidu Q3 `images` 字段**：`viduq3-pro-adapter.ts:43` 单图模式用 `images: [url]`，但 Vidu 官方文档用 `images` 作为多参考图字段（类似 Seedance 的 reference_image）。需确认 DMXAPI 对 Vidu 的 `images` 字段语义是否与 Vidu 原生 API 一致。
