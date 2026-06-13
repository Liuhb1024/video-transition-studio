import { z } from "zod";

export const idSchema = z.string().min(1);

export const createProjectSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional().nullable(),
  targetPlatform: z.string().max(80).optional().nullable(),
  aspectRatio: z.string().default("9:16")
});

export const updateProjectSchema = createProjectSchema.partial();

export const saveCanvasSchema = z.object({
  nodes: z.array(z.record(z.unknown())),
  edges: z.array(z.record(z.unknown()))
});

export const createFramePairSchema = z.object({
  firstFrameId: idSchema,
  lastFrameId: idSchema,
  firstFrameDesc: z.string().max(1000).optional().nullable(),
  lastFrameDesc: z.string().max(1000).optional().nullable(),
  sortOrder: z.number().int().min(0).optional()
});

export const updateFramePairSchema = z.object({
  firstFrameDesc: z.string().max(1000).optional().nullable(),
  lastFrameDesc: z.string().max(1000).optional().nullable(),
  sortOrder: z.number().int().min(0).optional()
});

export const renderPromptSchema = z.object({
  templateId: idSchema,
  projectId: idSchema.optional(),
  framePairId: idSchema.optional(),
  variables: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).default({})
});

export const savePromptSchema = z.object({
  projectId: idSchema.optional(),
  framePairId: idSchema.optional(),
  templateId: idSchema.optional(),
  prompt: z.string().min(1),
  variables: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).default({}),
  isFavorite: z.boolean().default(true)
});

export const generatePromptSchema = z.object({
  firstFrameDesc: z.string().min(1),
  lastFrameDesc: z.string().min(1),
  transitionName: z.string().min(1),
  transitionAction: z.string().optional().default("自然连贯地完成首尾帧转场"),
  style: z.string().optional().default("电影感、稳定、清晰")
});

export const describeFrameSchema = z.object({
  image: z.string().min(1)
});

export const analyzeVideoSchema = z
  .object({
    assetId: idSchema.optional(),
    videoUrl: z.string().min(1).optional()
  })
  .refine((data) => Boolean(data.assetId || data.videoUrl), { message: "缺少视频来源" });

export const optimizePromptSchema = z.object({
  analysis: z.record(z.unknown()),
  templatePrompt: z.string().optional(),
  userNote: z.string().max(2000).optional(),
  duration: z.number().min(2).max(12).optional()
});

export const analyzeFramesSchema = z.object({
  firstFrameId: idSchema,
  lastFrameId: idSchema,
  llmDraft: z.string().optional(),
  effectPrompt: z.string().optional(),
  effectTitle: z.string().optional(),
  userNote: z.string().max(2000).optional(),
  duration: z.number().min(2).max(12).optional()
});

export const analyzeImageVideoSchema = z.object({
  frameId: idSchema,
  frameRole: z.enum(["first_frame", "last_frame"]).optional(),
  effectPrompt: z.string().optional(),
  effectTitle: z.string().optional(),
  userNote: z.string().max(2000).optional(),
  duration: z.number().min(2).max(12).optional()
});

export const generateSchema = z.object({
  projectId: idSchema,
  framePairId: idSchema.optional(),
  templateId: idSchema.optional(),
  promptText: z.string().min(1),
  modelId: z.string().default("mock-provider"),
  params: z.record(z.unknown()).default({})
});

export const timelineClipSchema = z.object({
  timelineId: idSchema,
  resultId: idSchema.optional(),
  assetId: idSchema.optional(),
  startMs: z.number().int().min(0).default(0),
  durationMs: z.number().int().min(1).default(5000),
  sortOrder: z.number().int().min(0).default(0)
});

export const updateTimelineClipSchema = z.object({
  startMs: z.number().int().min(0).optional(),
  durationMs: z.number().int().min(1).optional(),
  sortOrder: z.number().int().min(0).optional()
});

export const exportSchema = z.object({
  projectId: idSchema,
  timelineId: idSchema
});

export const editImageSchema = z.object({
  assetIds: z.array(idSchema).min(1).max(4),
  modelSlug: z.string().default("doubao-seedream-5-lite"),
  prompt: z.string().min(1),
  projectId: idSchema.optional(),
  mode: z.enum(["style-transfer", "enhance", "fusion"]).default("enhance"),
  aspectRatio: z.enum(["9:16", "16:9", "9:21", "21:9"]).default("9:16")
});
