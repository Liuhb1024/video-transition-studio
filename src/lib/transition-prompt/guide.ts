export const TRANSITION_PROMPT_FORMULA = [
  "@图片1 首帧 + @图片2 尾帧",
  "分时段写过程（0-1s / 1-3s / 3-4s）",
  "一种转场机制（蔓延 / 粒子 / 光扫 / 溶解）",
  "约束：同脸同站位、无跳切无闪烁"
].join(" · ");

export const MODEL_PROMPT_TIPS = [
  { model: "Kling V3", tips: "首尾帧构图/光线尽量接近；Prompt 写动作与运镜，外观由图片决定；4-5s 人像变装更稳" },
  { model: "Vidu Q3 Pro", tips: "描述首尾帧之间的变化过程；两图分辨率接近；movement_amplitude 控制运动幅度" },
  { model: "Seedance 2.0", tips: "必须 @图片1/@图片2；分时段 + 转场机制 + 约束词；4s 以上建议分段" }
] as const;

export const I2V_PROMPT_FORMULA =
  "以输入图为首帧 + 单一核心动作 + 明确运镜 + 约束句（禁止 @图片1/@图片2、转场、morph）";

export const MODEL_I2V_TIPS = [
  { model: "Kling V3", tips: "只写动作与运镜；videoMode=last 接尾帧；cfg 0.4-0.5；negative 填变形/闪烁" },
  { model: "Vidu Q3 Pro", tips: "明确运镜动词；movement_amplitude 小动作用 small；单图 images[1]" },
  { model: "Seedance 2.0", tips: "以输入图为首帧；单条只一种运镜；分时段写动作节奏" }
] as const;

export const TEMPLATE_CATEGORY_TO_ASSET: Record<string, string> = {
  MORPHING: "morph",
  DISSOLVE: "dissolve",
  GLITCH: "glitch",
  PARTICLE: "particle",
  SMEAR: "smear",
  CAMERA_3D: "3d-orbit",
  LIGHT_LEAK: "light-leak",
  CUSTOM: "cinematic"
};

export function assetCategoryLabel(key: string) {
  const map: Record<string, string> = {
    glitch: "数码故障",
    dissolve: "柔光溶解",
    particle: "粒子重组",
    "3d-orbit": "3D 运镜",
    "light-leak": "漏光光效",
    smear: "动态涂抹",
    morph: "平滑形变",
    cinematic: "电影叙事",
    i2v: "图生视频"
  };
  return map[key] ?? key;
}
