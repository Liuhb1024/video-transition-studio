import { analyzeFramesSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { resolveUserAssetForDmx } from "@/lib/media/user-media";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是专业首尾帧转场 Prompt 工程师（兼容 Kling V3 / Vidu Q3 / Seedance 2.0）。用户会给你首帧、尾帧两张图，以及可选的 LLM 草稿、转场参考 Prompt。

任务：写出可直接用于图生视频的中文转场 Prompt，重点描述「从首帧到尾帧」的过渡过程。

模型规范：
- Kling：首尾帧构图/光线尽量接近；Prompt 写动作、运镜、变化机制，外观由图片决定
- Vidu：描述两帧之间的变化过程与运动幅度，避免无关场景改写
- Seedance：必须 @图片1/@图片2，分时段描述，转场机制明确

硬性要求：
1. 必须使用 @图片1 标注首帧、@图片2 标注尾帧
2. 按目标时长分段描述（如 0-1s / 1-3s / 3-4s）
3. 写清一种转场机制、运镜、光影变化，动作外化
4. 若提供了 LLM 草稿，以其转场思路为基础，但必须匹配当前首尾帧画面
5. 若提供了转场参考 Prompt，吸收其转场手法但不要照抄无关内容
6. 人像变装场景：同脸同身形、同站位，写清服装/妆造如何变化
7. 末尾必须包含：面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字
8. 150-280 字，只输出 Prompt 正文，不要解释`;

function buildUserText(params: {
  llmDraft?: string;
  effectPrompt?: string;
  effectTitle?: string;
  userNote?: string;
  duration?: number;
}) {
  const parts = [
    `目标时长：${params.duration ?? 5} 秒`,
    params.llmDraft ? `\n## LLM 转场草稿（可选，需结合下方两张图修正）\n${params.llmDraft}` : "",
    params.effectPrompt
      ? `\n## 效果参考：${params.effectTitle ?? "素材库效果"}\n${params.effectPrompt}`
      : "",
    params.userNote ? `\n## 用户补充\n${params.userNote}` : "",
    "\n请根据上方两张图片（首帧、尾帧）生成最终转场 Prompt。"
  ];
  return parts.filter(Boolean).join("\n");
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, analyzeFramesSchema);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      const effectHint = data.effectTitle ? `，参考${data.effectTitle}效果` : "";
      const llmHint = data.llmDraft ? "，融合 LLM 草稿思路" : "";
      return Response.json({
        prompt: `@图片1 作为首帧，@图片2 作为尾帧。0-1s：保持首帧构图与主体姿态；1-3s：镜头平稳推进，画面元素沿转场路径自然变形${effectHint}${llmHint}；3-${data.duration ?? 5}s：精准落位尾帧构图与光线。面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字。`,
        dryRun: true
      });
    }

    const [firstFrameUrl, lastFrameUrl] = await Promise.all([
      resolveUserAssetForDmx(user.id, data.firstFrameId),
      resolveUserAssetForDmx(user.id, data.lastFrameId)
    ]);

    const modelConfig = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.vlm } });
    const userText = buildUserText(data);
    const result = await dmxChatCompletion({
      userId: user.id,
      model: modelConfig?.modelId ?? "doubao-seed-2-0-pro-260215",
      temperature: 0.45,
      max_tokens: 1200,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: userText },
            { type: "text", text: "【首帧 @图片1】" },
            { type: "image_url", image_url: { url: firstFrameUrl } },
            { type: "text", text: "【尾帧 @图片2】" },
            { type: "image_url", image_url: { url: lastFrameUrl } }
          ]
        }
      ]
    });

    const prompt = result.text.trim();
    if (!prompt) throw new Error("VLM 未返回有效 Prompt");

    const model = modelConfig;
    if (model) {
      await prisma.modelConfig.update({
        where: { id: model.id },
        data: { callCount: { increment: 1 }, successCount: { increment: 1 } }
      });
    }

    return Response.json({ prompt, usage: result.usage });
  } catch (error) {
    const model = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.vlm } }).catch(() => null);
    if (model) {
      await prisma.modelConfig
        .update({ where: { id: model.id }, data: { callCount: { increment: 1 }, failureCount: { increment: 1 } } })
        .catch(() => null);
    }
    return handleRouteError(error);
  }
}
