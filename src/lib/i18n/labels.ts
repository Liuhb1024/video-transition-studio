export const categoryLabels: Record<string, string> = {
  MORPHING: "平滑形变",
  DISSOLVE: "柔光溶解",
  GLITCH: "数码故障",
  PARTICLE: "粒子重组",
  SMEAR: "动态涂抹",
  CAMERA_3D: "3D 环绕运镜",
  LIGHT_LEAK: "漏光绽放",
  CUSTOM: "自定义模板"
};

export const modelTypeLabels: Record<string, string> = {
  VIDEO: "视频模型",
  LLM: "文本模型",
  VLM: "视觉理解模型",
  IMAGE: "图片模型",
  MOCK: "模拟模型"
};

export const evaluationLabels: Record<string, string> = {
  temporal_coherence: "时序连贯",
  transition_quality: "转场质量",
  visual_fidelity: "画面保真",
  prompt_adherence: "Prompt 还原",
  aesthetic_appeal: "美学表现"
};

export const categoryLabel = (value: string) => categoryLabels[value] ?? value;
export const modelTypeLabel = (value: string) => modelTypeLabels[value] ?? value;
export const evaluationLabel = (value: string) => evaluationLabels[value] ?? value.replaceAll("_", " ");
