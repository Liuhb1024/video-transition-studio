import { describeFrameSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { resolveUserMediaUrlForDmx } from "@/lib/media/user-media";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是图像理解助手。只描述图片中确实存在的内容，不编造画面外信息。用中文输出结构化字段，每个字段 20 字以内：
主体：
动作：
场景：
光线：
色调：
细节：
如果字段不适用，写“无”。`;

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, describeFrameSchema);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      return Response.json({
        description: "主体：画面主体清晰\n动作：静止构图\n场景：室内或抽象背景\n光线：柔和均匀\n色调：中性色调\n细节：边缘清晰",
        dryRun: true
      });
    }

    const modelConfig = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.vlm } });
    const imageUrl = await resolveUserMediaUrlForDmx(user.id, data.image);
    const result = await dmxChatCompletion({
      userId: user.id,
      model: modelConfig?.modelId ?? "doubao-seed-2-0-pro-260215",
      temperature: 0.2,
      max_tokens: 500,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: "请按要求描述这张图片。" },
            { type: "image_url", image_url: { url: imageUrl } }
          ]
        }
      ]
    });

    const model = modelConfig;
    if (model) await prisma.modelConfig.update({ where: { id: model.id }, data: { callCount: { increment: 1 }, successCount: { increment: 1 } } });

    return Response.json({ description: result.text, usage: result.usage });
  } catch (error) {
    const model = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.vlm } }).catch(() => null);
    if (model) await prisma.modelConfig.update({ where: { id: model.id }, data: { callCount: { increment: 1 }, failureCount: { increment: 1 } } }).catch(() => null);
    return handleRouteError(error);
  }
}
