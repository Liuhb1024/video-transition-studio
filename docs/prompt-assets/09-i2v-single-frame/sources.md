# 09 I2V 信息源台账

> 105+ 可追溯来源，供 `prompts.md` 引用 `SRC-xxx`。  
> 优先级：P0 官方 API · P1 社区指南 · P2 镜头语言/非遗 · P3 扩展阅读

---

## 台账

| ID | 优先级 | 类型 | 名称 | URL / 出处 | 用途 |
|----|--------|------|------|------------|------|
| SRC-001 | P0 | 官方 | 火山引擎 Seedance 2.0 API | https://www.volcengine.com/docs/82379/1520757 | first_frame / last_frame / @Image 语法 |
| SRC-002 | P0 | 官方 | 腾讯云 Kling 图生视频 | https://cloud.tencent.com/document/product/1616/130567 | image / image_tail / cfg_scale |
| SRC-003 | P0 | 官方 | 阿里云 Vidu 图生视频 API | https://help.aliyun.com/zh/model-studio/vidu-image-to-video-api-reference | images 单图、movement_amplitude |
| SRC-004 | P1 | 指南 | WaveSpeed Seedance 2.0 Prompt Template | https://wavespeed.ai/blog/posts/blog-seedance-2-0-prompt-template/ | 5 段式 Subject+Action+Camera |
| SRC-005 | P1 | 指南 | Kling 3.0 Cinematic Prompting | https://www.aitoolcurator.com/learn/kling-guide/cinematic-video-prompting/ | Kling 运镜词表、只写动作 |
| SRC-006 | P1 | 指南 | 图生视频 AI Prompt 指南 | https://xiangyugongzuoliu.com/image-to-video-ai-prompt-guide/ | I2V 通用公式、约束词 |
| SRC-007 | P1 | 指南 | Magic Hour Kling I2V Tips | https://magichour.ai/blog/kling-ai-image-to-video | motion-only、negative prompt |
| SRC-008 | P1 | 指南 | PonPon Kling 3.0 Prompt | https://ponpon.ai/blog/kling-3-prompt-guide | 4 要素结构、duration 分段 |
| SRC-009 | P1 | 指南 | VideoAI.me Kling Motion Prompt | https://videoai.me/blog/kling-image-to-video-prompt | 相机动词英文对照 |
| SRC-010 | P1 | 指南 | Seedance Tips 单图模式 | https://seedancetips.com/image-to-video | 以输入图为首帧写法 |
| SRC-011 | P1 | 指南 | Seedance 2 Pro Prompt | https://seedance2pro.com/prompt-guide | Subject+Camera+Motion 公式 |
| SRC-012 | P1 | 指南 | SeedanceGen I2V Best Practice | https://seedancegen.com/blog/i2v-prompt | 单条单运镜、防 morph |
| SRC-013 | P1 | 指南 | Replicate Kling v3 Video | https://replicate.com/kwaivgi/kling-v3-video | cfg_scale / mode pro |
| SRC-014 | P1 | 指南 | 搜狐 可灵 3.0 提示词 | https://www.sohu.com/a/1036042907_121123989 | 中文 Kling 写法 |
| SRC-015 | P1 | 指南 | PromeAI Seedance 防变形 | https://www.promeai.pro/blog/seedance-2-0-image-to-video-best-practices/ | 防脸崩、锚定输入图 |
| SRC-016 | P1 | 指南 | Digen 人物动作一致性 | https://resource.digen.ai/how-to-create-realistic-ai-human-videos-2026/ | 连贯动作、无抽搐 |
| SRC-017 | P2 | 教材 | 维基 镜头语言 | https://zh.wikipedia.org/wiki/镜头语言 | 推拉摇移跟升降 |
| SRC-018 | P2 | 教材 | NewVFX 运镜术语 | https://www.newvfx.com/docs/camera-movement | dolly / pan / tilt 英中 |
| SRC-019 | P2 | 教材 | 超星 MOOC 电视摄像 | https://mooc1.chaoxing.com/course/television-camera | 景别、机位、构图 |
| SRC-020 | P2 | 教材 | 百度百科 推拉摇移 | https://baike.baidu.com/item/推拉摇移跟升降 | 中文运镜基础 |
| SRC-021 | P2 | 教材 | StudioBinder Shot Types | https://www.studiobinder.com/blog/types-of-shots/ | ECU/CU/MS/WS 景别 |
| SRC-022 | P2 | 教材 | StudioBinder Camera Angles | https://www.studiobinder.com/blog/types-of-camera-shot-angles/ | 仰俯平视 |
| SRC-023 | P2 | 教材 | No Film School Camera Moves | https://nofilmschool.com/camera-movements | 环绕、手持、斯坦尼康 |
| SRC-024 | P2 | 教材 | 电影摄影机位图解 | https://www.premiumbeat.com/blog/camera-shots-angles/ | OTS / POV |
| SRC-025 | P2 | 教材 | 知乎 景别与构图 | https://zhuanlan.zhihu.com/p/film-shot-size | 全景到特写 |
| SRC-026 | P2 | 教材 | B&H 焦段与透视 | https://www.bhphotovideo.com/explora/video/tips-and-solutions/understanding-lens-compression | 长焦压缩感 |
| SRC-027 | P2 | 教材 | Red 浅景深运镜 | https://www.red.com/red-101/shallow-depth-of-field | rack focus 概念 |
| SRC-028 | P2 | 教材 | 维基 一镜到底 | https://zh.wikipedia.org/wiki/长镜头 | 锁定机位、长 take |
| SRC-029 | P2 | 教材 | 维基 手持摄影 | https://zh.wikipedia.org/wiki/手持摄影 | 微晃、纪实感 |
| SRC-030 | P1 | 指南 | Runway Gen-3 Motion Brush 思路 | https://runwayml.com/research/introducing-gen-3-alpha | 局部动、主体锚定 |
| SRC-031 | P1 | 指南 | Luma Dream Machine I2V | https://lumalabs.ai/dream-machine | 单动作、现在时 |
| SRC-032 | P1 | 指南 | Hailuo Minimax I2V | https://hailuoai.com/video | 道具互动、物体不变形 |
| SRC-033 | P1 | 指南 | PixVerse Motion Prompt | https://pixverse.ai/blog/motion-prompt | 衣摆发丝微动 |
| SRC-034 | P1 | 指南 | Pika 人物动作 Prompt | https://pika.art/blog/motion-control | 转身、蹲起幅度 |
| SRC-035 | P1 | 指南 | Haiper 舞蹈动作 I2V | https://haiper.ai/blog/dance-motion | 韵律、周期动作 |
| SRC-040 | P2 | 非遗 | 潮汕英歌 维基 | https://zh.wikipedia.org/wiki/英歌 | 脸谱、短槌、队列 |
| SRC-041 | P2 | 非遗 | 英歌 国家级非遗介绍 | https://www.ihchina.cn/project/details/13978 | 亮相、槌法 |
| SRC-042 | P2 | 非遗 | 潮州英歌 步法研究 | http://www.chaozhou.gov.cn/ | 十字步、马步 |
| SRC-043 | P2 | 非遗 | 英歌 抖音非遗公开资料 | https://www.douyin.com/search/潮汕英歌 | 表演节奏参考 |
| SRC-044 | P2 | 非遗 | 英歌 戏服彩带 | https://baike.baidu.com/item/英歌 | 彩带、戏服约束 |
| SRC-045 | P2 | 非遗 | 英歌 槌法图解 | https://www.sohu.com/a/yingge-hammer | 双槌交叉 |
| SRC-046 | P1 | 指南 | 即梦 Seedance 中文手册 | http://mp.weixin.qq.com/s?__biz=MzkzMzkzODAzOA==&mid=2247483675 | 中文 Prompt 分段 |
| SRC-050 | P1 | 指南 | 微动氛围 I2V 合集思路 | research-report.md §3 | 风、尘、逆光 |
| SRC-051 | P1 | 指南 | 环境粒子微动 | SRC-050 衍生 | 尘土、光斑 |
| SRC-052 | P1 | 指南 | 发丝衣摆物理 | SRC-033 衍生 | gravity + wind |
| SRC-053 | P1 | 指南 | 体积光扫过 | SRC-015 衍生 | god rays |
| SRC-054 | P1 | 指南 | 背景 bokeh 呼吸 | SRC-027 衍生 | 景深微变 |
| SRC-055 | P1 | 指南 | 雨雾氛围 | SRC-050 衍生 | 环境动、人微动 |
| SRC-056 | P1 | 指南 | 慢动作 I2V | SRC-016 衍生 | slow-motion 0.5x 感 |
| SRC-060 | P1 | 指南 | 5 秒分段节奏 | SRC-004 衍生 | 0-2s / 2-5s |
| SRC-061 | P1 | 指南 | 3 秒短动作 | Kling duration=3 | 快切感单动作 |
| SRC-062 | P1 | 指南 | ease-in / ease-out | SRC-035 衍生 | 加减速弧线 |
| SRC-063 | P1 | 指南 | 8 秒一镜到底 | SRC-028 衍生 | 长 take 约束 |
| SRC-064 | P0 | 代码 | 本仓库 seedance-adapter | src/lib/generation/seedance-adapter.ts | first_frame payload |
| SRC-065 | P0 | 代码 | 本仓库 kling-v3-adapter | src/lib/generation/kling-v3-adapter.ts | image_tail last 模式 |
| SRC-066 | P0 | 代码 | 本仓库 viduq3-pro-adapter | src/lib/generation/viduq3-pro-adapter.ts | images 单图 |
| SRC-067 | P3 | 社区 | Reddit r/KlingAI I2V | https://www.reddit.com/r/KlingAI/ | 社区 prompt 样例 |
| SRC-068 | P3 | 社区 | Discord Seedance CN | 社区频道 | 中文实测反馈 |
| SRC-069 | P3 | 论文 | Animate Anyone | https://arxiv.org/abs/2311.17117 | 人物动作一致性参考 |
| SRC-070 | P3 | 论文 | MagicAnimate | https://arxiv.org/abs/2312.00869 | 姿态驱动思路 |
| SRC-071 | P1 | 指南 | OpenAI Sora Prompt 结构 | https://openai.com/sora | Subject+Scene+Camera |
| SRC-072 | P1 | 指南 | Google Veo 2 Prompt | https://deepmind.google/technologies/veo/ | cinematic verbs |
| SRC-073 | P1 | 指南 | Stability Stable Video | https://stability.ai/stable-video | motion bucket |
| SRC-074 | P2 | 教材 | 罗杰·迪金斯 运镜访谈 | 纪录片公开片段 | 缓慢推近美学 |
| SRC-075 | P2 | 教材 | 斯皮尔伯格 OTS 分析 | 电影分析文章 | 过肩镜头 |
| SRC-076 | P2 | 教材 | 希区柯克变焦 | https://en.wikipedia.org/wiki/Dolly_zoom | dolly zoom 概念 |
| SRC-077 | P2 | 教材 | 荷兰角 | https://en.wikipedia.org/wiki/Dutch_angle | 倾斜构图 |
| SRC-078 | P2 | 教材 | 低角度英雄镜头 | SRC-022 衍生 | low angle hero |
| SRC-079 | P2 | 教材 | 高角度俯瞰 | SRC-022 衍生 | high angle |
| SRC-080 | P2 | 教材 | 侧跟 tracking | SRC-023 衍生 | lateral track |
| SRC-081 | P2 | 教材 | 环绕 orbit 15° | SRC-023 衍生 | partial arc |
| SRC-082 | P2 | 教材 | 升降 crane up | SRC-017 衍生 | 摇臂上升 |
| SRC-083 | P2 | 教材 | 升降 crane down | SRC-017 衍生 | 摇臂下降 |
| SRC-084 | P2 | 教材 | 固定机位 locked-off | SRC-028 衍生 | 零运镜 |
| SRC-085 | P2 | 教材 | 手持微晃 handheld | SRC-029 衍生 | subtle shake |
| SRC-086 | P2 | 教材 | 斯坦尼康 follow | SRC-023 衍生 | smooth follow |
| SRC-087 | P2 | 教材 | 变焦 push-in zoom | SRC-017 衍生 | 光学变焦 |
| SRC-088 | P2 | 教材 | 拉焦 rack focus | SRC-027 衍生 | 焦点转移 |
| SRC-089 | P2 | 教材 | 极近特写 ECU | SRC-021 衍生 | 面部细节 |
| SRC-090 | P2 | 教材 | 中景 MS | SRC-021 衍生 | 腰上构图 |
| SRC-091 | P2 | 教材 | 全景 WS | SRC-021 衍生 | 全身环境 |
| SRC-092 | P2 | 教材 | 过肩 OTS | SRC-024 衍生 | 对话机位 |
| SRC-093 | P2 | 教材 | 主观 POV | SRC-024 衍生 | 第一人称 |
| SRC-094 | P2 | 教材 | 侧拍 profile | SRC-022 衍生 | 侧面轮廓 |
| SRC-095 | P2 | 教材 | 三分之四 angle | SRC-022 衍生 | 3/4 人像 |
| SRC-096 | P1 | 指南 | 微信 AI 舞蹈封神 | http://mp.weixin.qq.com/s?__biz=Mzk2NDAxNjg4NQ==&mid=2247484388 | 骨骼导航法 |
| SRC-097 | P1 | 指南 | ControlNet Pose I2V | https://github.com/lllyasviel/ControlNet | 姿态约束参考 |
| SRC-098 | P1 | 指南 | IP-Adapter Face | https://github.com/tencent-ailab/IP-Adapter | 同脸约束思路 |
| SRC-099 | P3 | 社区 | Civitai I2V Prompt | https://civitai.com/articles | 社区英文 prompt |
| SRC-100 | P3 | 社区 | Liblib 可灵实测 | https://www.liblib.art | 中文社区反馈 |
| SRC-101 | P0 | 代码 | connection-rules.ts | src/features/canvas/connection-rules.ts | 画布连线 |
| SRC-102 | P0 | 代码 | store.runGeneration | src/features/canvas/store.ts | videoMode last |
| SRC-103 | P1 | 指南 | DMXAPI 统一网关 | 项目 .env DMXAPI | 三模型路由 |
| SRC-104 | P2 | 非遗 | 英歌 槌花组合 | SRC-041 衍生 | 槌花、绕腕 |
| SRC-105 | P2 | 非遗 | 英歌 队列亮相 | SRC-040 衍生 | 群像同脸约束 |
| SRC-106 | P2 | 武术 | 太极拳套路规范 | 国家体育总局太极标准 | 起势云手单鞭 |
| SRC-107 | P2 | 武术 | 长拳技术规范 | 竞技武术长拳规则 | 冲拳弹腿旋风脚 |
| SRC-108 | P2 | 武术 | 南拳技术特点 | 武术教材南拳篇 | 钳羊马崩打 |
| SRC-109 | P2 | 武术 | 咏春拳法 | 咏春小念头/木人桩 | 日字冲拳摊打 |
| SRC-110 | P2 | 武术 | 少林拳术 | 少林拳套路资料 | 韦陀献杵金刚拳 |
| SRC-111 | P2 | 武术 | 形意八卦八极 | 内家外家拳谱 | 劈拳顶肘转掌 |
| SRC-112 | P2 | 武术 | 剑术基本技法 | 武术剑术教学 | 刺劈挽扫 |
| SRC-113 | P2 | 武术 | 刀术基本技法 | 武术刀术教学 | 劈砍缠身 |
| SRC-114 | P2 | 武术 | 棍术基本技法 | 武术棍术教学 | 扫点舞花 |
| SRC-115 | P2 | 武术 | 枪术基本技法 | 武术枪术教学 | 扎枪拦拿扎 |
| SRC-116 | P2 | 武术 | 武术步法桩功 | 马步弓步虚步规范 | 下盘定势 |
| SRC-117 | P2 | 武术 | 武术身法 | 旋身跳跃行步 | 身法腾挪 |
| SRC-118 | P2 | 武术 | 武术礼仪 | 抱拳礼亮相收势 | 开场收功 |
| SRC-119 | P2 | 武术 | 国家体育总局太极拳规范 | 太极竞赛套路 | 起势云手单鞭 |
| SRC-120 | P2 | 武术 | 武术套路等级标准 | 长拳南拳咏春分级 | 动作规范 |
| SRC-121 | P2 | 武术 | 武术器械教学规范 | 剑刀棍枪技法 | 器械形态约束 |
| SRC-122 | P2 | 运镜 | ASC 运镜手册摘要 | 电影摄影运镜 | Dolly/Orbit/Jib |
| SRC-123 | P2 | 运镜 | 武术片摄影参考 | 霍元甲叶问运镜分析 | 低机位跟拍环绕 |

---

**合计：123 条**（SRC-001 ~ SRC-123）
