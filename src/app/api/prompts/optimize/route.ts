import { optimizePromptSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { normalizeCorpus, type VideoAnalysisCorpus } from "@/lib/canvas/video-analysis";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是 Seedance 2.0 首尾帧转场 Prompt 工程师。根据「视频分析语料」和可选「模板骨架」，写出可直接用于图生视频的中文 Prompt。

硬性要求：
1. 必须使用 @图片1 标注首帧、@图片2 标注尾帧
2. 按时间段描述（根据目标时长分段，如 0-1s / 1-3s / 3-4s）
3. 写清转场机制、运镜、光影变化
4. 末尾必须包含约束：面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字
5. 150-280 字，动作外化，禁止空泛形容词
6. 只输出 Prompt 正文，不要解释`;

function buildUserMessage(corpus: VideoAnalysisCorpus, templatePrompt?: string, userNote?: string, duration?: number) {
  const parts = [
    "## 视频分析语料",
    JSON.stringify(corpus, null, 2),
    templatePrompt ? `\n## 模板骨架（可参考结构，不要照抄变量占位符）\n${templatePrompt}` : "",
    userNote ? `\n## 用户补充\n${userNote}` : "",
    `\n## 目标时长\n${duration ?? 4} 秒`
  ];
  return parts.filter(Boolean).join("\n");
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, optimizePromptSchema);
    const corpus = normalizeCorpus(data.analysis);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      return Response.json({
        prompt: `@图片1 作为首帧，@图片2 作为尾帧。参考转场：${corpus.transition.type}，${corpus.transition.mechanism}。0-1s：保持首帧构图，${corpus.camera.primary}；1-3s：${corpus.lighting.change}；3-4s：精准落位尾帧。面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字。`,
        dryRun: true
      });
    }

    const modelConfig = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.deepseek } });
    const result = await dmxChatCompletion({
      userId: user.id,
      model: modelConfig?.modelId ?? "deepseek-v4-pro-guan",
      temperature: 0.65,
      max_tokens: 1200,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: buildUserMessage(corpus, data.templatePrompt, data.userNote, data.duration) }
      ]
    });

    const model = modelConfig;
    if (model) {
      await prisma.modelConfig.update({
        where: { id: model.id },
        data: { callCount: { increment: 1 }, successCount: { increment: 1 } }
      });
    }

    return Response.json({ prompt: result.text.trim(), usage: result.usage });
  } catch (error) {
    const model = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.deepseek } }).catch(() => null);
    if (model) {
      await prisma.modelConfig
        .update({ where: { id: model.id }, data: { callCount: { increment: 1 }, failureCount: { increment: 1 } } })
        .catch(() => null);
    }
    return handleRouteError(error);
  }
}
