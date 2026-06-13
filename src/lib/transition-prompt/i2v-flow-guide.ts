export const I2V_FLOW_GUIDE = {
  title: "图生视频 I2V（让一张定妆图动起来）",
  oneLiner: "1 张图 + 1 条动作 Prompt → 3~8 秒短片（不是首尾帧转场）",
  steps: [
    {
      n: 1,
      title: "拖节点",
      body: "工作流拖入「I2V 图生视频 Prompt」+「生成任务」"
    },
    {
      n: 2,
      title: "接单帧",
      body: "素材设尾帧（或首帧）→ 连 I2V 左「单帧」+ 生成左「尾帧素材」"
    },
    {
      n: 3,
      title: "选 Prompt",
      body: "侧栏 I2V Prompt 库拖一条 → 连 I2V「Prompt 模板」（推荐太极/运镜类）"
    },
    {
      n: 4,
      title: "串生成",
      body: "I2V 右侧圆点 → 生成节点「Prompt」口"
    },
    {
      n: 5,
      title: "开跑",
      body: "生成选「尾帧生视频」→ I2V 点「分析单图」→ 生成点「生成」"
    }
  ],
  checklist: [
    { key: "asset", label: "单帧素材已连 I2V + 生成" },
    { key: "template", label: "I2V 模板已连（或手填 Prompt）" },
    { key: "prompt", label: "I2V 已连生成 Prompt 口" },
    { key: "mode", label: "生成模式 = 尾帧/首帧生视频" }
  ],
  vsTransition: {
    i2v: "1 张图 · 写「怎么动」· 面部服装与参考图一致",
    transition: "2 张图 · 写「A→B 转场」· 用 VLM 节点"
  },
  tips: [
    "武术/英歌：侧栏按「太极」「长拳」「器械」筛选",
    "模板连上后可点「分析单图」让 AI 结合你的图改写",
    "也可跳过分析，直接用库里的 Prompt 文本"
  ]
} as const;
