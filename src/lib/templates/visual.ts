import { TransitionCategory } from "@prisma/client";

export const templateCategoryVisual: Record<
  string,
  { gradient: string; accent: string; icon: string }
> = {
  [TransitionCategory.MORPHING]: {
    gradient: "from-violet-500/30 via-fuchsia-400/20 to-indigo-500/25",
    accent: "text-violet-400",
    icon: "🦋"
  },
  [TransitionCategory.DISSOLVE]: {
    gradient: "from-sky-500/30 via-cyan-400/20 to-blue-500/25",
    accent: "text-sky-400",
    icon: "🌊"
  },
  [TransitionCategory.GLITCH]: {
    gradient: "from-emerald-500/30 via-lime-400/20 to-green-500/25",
    accent: "text-emerald-400",
    icon: "🔌"
  },
  [TransitionCategory.PARTICLE]: {
    gradient: "from-amber-500/30 via-orange-400/20 to-yellow-500/25",
    accent: "text-amber-400",
    icon: "✨"
  },
  [TransitionCategory.SMEAR]: {
    gradient: "from-rose-500/30 via-pink-400/20 to-red-500/25",
    accent: "text-rose-400",
    icon: "🏃"
  },
  [TransitionCategory.CAMERA_3D]: {
    gradient: "from-indigo-500/30 via-purple-400/20 to-violet-500/25",
    accent: "text-indigo-400",
    icon: "🎥"
  },
  [TransitionCategory.LIGHT_LEAK]: {
    gradient: "from-orange-500/30 via-amber-300/20 to-yellow-400/25",
    accent: "text-orange-400",
    icon: "💡"
  },
  [TransitionCategory.CUSTOM]: {
    gradient: "from-slate-500/30 via-zinc-400/20 to-stone-500/25",
    accent: "text-slate-400",
    icon: "⚙️"
  }
};

export function getTemplateVisual(category: string) {
  return (
    templateCategoryVisual[category] ?? {
      gradient: "from-primary/25 via-primary/10 to-accent/20",
      accent: "text-primary",
      icon: "🎬"
    }
  );
}
