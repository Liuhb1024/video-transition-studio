export const PROMPT_CATEGORIES = [
  { key: "glitch", label: "数码故障", icon: "🔌" },
  { key: "dissolve", label: "柔光溶解", icon: "🌊" },
  { key: "particle", label: "粒子重组", icon: "✨" },
  { key: "3d-orbit", label: "3D 运镜", icon: "🎥" },
  { key: "light-leak", label: "漏光光效", icon: "💡" },
  { key: "smear", label: "动态涂抹", icon: "🏃" },
  { key: "morph", label: "平滑形变", icon: "🦋" },
  { key: "cinematic", label: "电影叙事", icon: "🎬" },
  { key: "i2v", label: "图生视频", icon: "🎞️" }
] as const;

export const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "简单",
  medium: "中等",
  hard: "高级"
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-emerald-500/15 text-emerald-400",
  medium: "bg-amber-500/15 text-amber-400",
  hard: "bg-rose-500/15 text-rose-400"
};
