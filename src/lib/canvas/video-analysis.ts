export type VideoAnalysisCorpus = {
  meta: {
    durationEstimate?: string;
    aspectRatio?: string;
    paceLabel?: string;
    styleTags?: string[];
  };
  subject: {
    description: string;
    openingFrame: string;
    closingFrame: string;
  };
  transition: {
    type: string;
    mechanism: string;
    durationEstimate?: string;
  };
  camera: {
    primary: string;
    secondary?: string;
    framingStart?: string;
    framingEnd?: string;
  };
  lighting: {
    change: string;
    colorGrade?: string;
    moodShift?: string;
  };
  timeline: Array<{ segment: string; description: string }>;
  highlights: {
    keyElements: string[];
    whyItWorks: string;
    borrowPatterns: string[];
    avoidPatterns?: string[];
  };
  draftPrompt?: string;
};

export function normalizeCorpus(raw: Record<string, unknown>): VideoAnalysisCorpus {
  const timeline = Array.isArray(raw.timeline)
    ? raw.timeline
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({
          segment: String(item.segment ?? ""),
          description: String(item.description ?? "")
        }))
        .filter((item) => item.segment || item.description)
    : [];

  const keyElements = Array.isArray(raw.keyElements)
    ? raw.keyElements.filter((item): item is string => typeof item === "string")
    : Array.isArray((raw.highlights as Record<string, unknown> | undefined)?.keyElements)
      ? ((raw.highlights as Record<string, unknown>).keyElements as unknown[]).filter((item): item is string => typeof item === "string")
      : [];

  const highlightsRaw = (raw.highlights as Record<string, unknown> | undefined) ?? {};

  return {
    meta: {
      durationEstimate: String(
        raw.durationEstimate ?? (raw.meta as Record<string, unknown> | undefined)?.durationEstimate ?? ""
      ),
      aspectRatio: String(raw.aspectRatio ?? ""),
      paceLabel: String(raw.paceDescription ?? raw.paceLabel ?? ""),
      styleTags: Array.isArray(raw.styleTags) ? raw.styleTags.filter((item): item is string => typeof item === "string") : []
    },
    subject: {
      description: String((raw.subject as Record<string, unknown> | undefined)?.description ?? raw.subjectDescription ?? ""),
      openingFrame: String((raw.subject as Record<string, unknown> | undefined)?.openingFrame ?? raw.openingFrame ?? ""),
      closingFrame: String((raw.subject as Record<string, unknown> | undefined)?.closingFrame ?? raw.closingFrame ?? "")
    },
    transition: {
      type: String(raw.transitionType ?? (raw.transition as Record<string, unknown> | undefined)?.type ?? ""),
      mechanism: String((raw.transition as Record<string, unknown> | undefined)?.mechanism ?? raw.transitionMechanism ?? ""),
      durationEstimate: String((raw.transition as Record<string, unknown> | undefined)?.durationEstimate ?? "")
    },
    camera: {
      primary: String(raw.cameraMovement ?? (raw.camera as Record<string, unknown> | undefined)?.primary ?? ""),
      secondary: String((raw.camera as Record<string, unknown> | undefined)?.secondary ?? ""),
      framingStart: String((raw.camera as Record<string, unknown> | undefined)?.framingStart ?? ""),
      framingEnd: String((raw.camera as Record<string, unknown> | undefined)?.framingEnd ?? "")
    },
    lighting: {
      change: String(raw.lightingChange ?? (raw.lighting as Record<string, unknown> | undefined)?.change ?? ""),
      colorGrade: String((raw.lighting as Record<string, unknown> | undefined)?.colorGrade ?? ""),
      moodShift: String((raw.lighting as Record<string, unknown> | undefined)?.moodShift ?? "")
    },
    timeline:
      timeline.length > 0
        ? timeline
        : [
            { segment: "转场类型", description: String(raw.transitionType ?? "") },
            { segment: "运镜", description: String(raw.cameraMovement ?? "") },
            { segment: "光影", description: String(raw.lightingChange ?? "") }
          ].filter((item) => item.description),
    highlights: {
      keyElements,
      whyItWorks: String(highlightsRaw.whyItWorks ?? raw.whyItWorks ?? ""),
      borrowPatterns: Array.isArray(highlightsRaw.borrowPatterns)
        ? highlightsRaw.borrowPatterns.filter((item): item is string => typeof item === "string")
        : Array.isArray(raw.borrowPatterns)
          ? raw.borrowPatterns.filter((item): item is string => typeof item === "string")
          : [],
      avoidPatterns: Array.isArray(highlightsRaw.avoidPatterns)
        ? highlightsRaw.avoidPatterns.filter((item): item is string => typeof item === "string")
        : []
    },
    draftPrompt: String(raw.generatedPrompt ?? raw.draftPrompt ?? "")
  };
}

export function corpusSummaryLines(corpus: VideoAnalysisCorpus) {
  return [
    corpus.transition.type && `转场：${corpus.transition.type}`,
    corpus.transition.mechanism && `机制：${corpus.transition.mechanism}`,
    corpus.camera.primary && `运镜：${corpus.camera.primary}`,
    corpus.lighting.change && `光影：${corpus.lighting.change}`,
    corpus.meta.paceLabel && `节奏：${corpus.meta.paceLabel}`,
    corpus.highlights.whyItWorks && `亮点：${corpus.highlights.whyItWorks}`
  ].filter(Boolean) as string[];
}
