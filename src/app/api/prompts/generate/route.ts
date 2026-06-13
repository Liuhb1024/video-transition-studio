import { generatePromptSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是专业 AI 视频首尾帧转场 Prompt 工程师。请按公式写中文视频生成 Prompt：主体 + 首帧状态 + 尾帧状态 + 过渡动作 + 运镜 + 光线 + 风格 + 约束 + 负面提示。
要求：150-250 字；动作用明确动词；光线描述具体；角色服装颜色和特征写清楚以避免漂移；运镜使用推、拉、摇、移、跟、升降等标准术语；必须明确“从 A 状态过渡到 B 状态”；负面提示最多 3-5 条。只输出 Prompt 正文。`;

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, generatePromptSchema);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      return Response.json({
        prompt: `${data.firstFrameDesc} 从首帧状态自然过渡到 ${data.lastFrameDesc}，使用${data.transitionName}转场，动作表现为${data.transitionAction}。镜头采用平稳跟拍与轻微推进，光线保持下午4点金色侧逆光，整体风格为${data.style}。保持主体服装、比例和面部特征一致，最后精准落在尾帧构图。负面提示：不要模糊、不要变形、不要闪烁。`,
        dryRun: true
      });
    }

    const modelConfig = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.deepseek } });
    const result = await dmxChatCompletion({
      userId: user.id,
      model: modelConfig?.modelId ?? "deepseek-v4-pro-guan",
      temperature: 0.7,
      max_tokens: 900,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `首帧描述：${data.firstFrameDesc}\n尾帧描述：${data.lastFrameDesc}\n转场模板：${data.transitionName}\n转场动作：${data.transitionAction}\n风格偏好：${data.style}`
        }
      ]
    });

    const model = modelConfig;
    if (model) {
      await prisma.modelConfig.update({ where: { id: model.id }, data: { callCount: { increment: 1 }, successCount: { increment: 1 } } });
    }

    return Response.json({ prompt: result.text, usage: result.usage });
  } catch (error) {
    const model = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.deepseek } }).catch(() => null);
    if (model) await prisma.modelConfig.update({ where: { id: model.id }, data: { callCount: { increment: 1 }, failureCount: { increment: 1 } } }).catch(() => null);
    return handleRouteError(error);
  }
}
