export type EvaluationDimensions = {
  temporal_coherence: number;
  transition_quality: number;
  visual_fidelity: number;
  prompt_adherence: number;
  aesthetic_appeal: number;
};

export type MockEvaluation = {
  dimensions: EvaluationDimensions;
  totalScore: number;
};

const weights: Record<keyof EvaluationDimensions, number> = {
  temporal_coherence: 0.24,
  transition_quality: 0.28,
  visual_fidelity: 0.22,
  prompt_adherence: 0.15,
  aesthetic_appeal: 0.11
};

function seededValue(seed: string, offset: number) {
  let hash = 0;
  for (const char of `${seed}:${offset}`) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return 6 + (hash % 41) / 10;
}

export function createMockEvaluation(seed: string): MockEvaluation {
  const dimensions: EvaluationDimensions = {
    temporal_coherence: seededValue(seed, 1),
    transition_quality: seededValue(seed, 2),
    visual_fidelity: seededValue(seed, 3),
    prompt_adherence: seededValue(seed, 4),
    aesthetic_appeal: seededValue(seed, 5)
  };

  const totalScore = Object.entries(dimensions).reduce((total, [key, value]) => {
    return total + value * weights[key as keyof EvaluationDimensions];
  }, 0);

  return {
    dimensions,
    totalScore: Math.round(totalScore * 10) / 10
  };
}
