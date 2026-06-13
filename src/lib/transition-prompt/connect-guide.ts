export const PROMPT_CONNECT_GUIDE = {
  full: {
    badge: "完整 Prompt",
    short: "→ VLM",
    target: "VLM 节点左侧「完整 Prompt」口",
    when: "日常变装：首尾帧 + 完整 Prompt → VLM → 生成"
  },
  skeleton: {
    badge: "骨架",
    short: "→ LLM",
    target: "LLM 节点左侧「骨架·模板」口",
    when: "抄参考视频：参考视频 → 分析 → LLM ← 骨架 → VLM"
  }
} as const;

export const I2V_CONNECT_GUIDE = {
  template: {
    badge: "I2V Prompt",
    short: "→ I2V",
    target: "I2V Prompt 节点左侧「Prompt 模板」口",
    when: "尾帧定妆 + I2V 库 Prompt → I2V 节点 → 生成（videoMode=last）"
  }
} as const;
