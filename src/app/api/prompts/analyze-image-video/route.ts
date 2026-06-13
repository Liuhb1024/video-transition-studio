import { analyzeImageVideoSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { resolveUserAssetForDmx } from "@/lib/media/user-media";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是专业单图生视频（I2V）Prompt 工程师，兼容 Kling V3 / Vidu Q3 / Seedance 2.0 单图模式。

任务：根据用户输入的一张定妆/尾帧/首帧图片，写出可直接用于「让静图动起来」的中文 I2V Prompt。

与首尾帧转场完全不同：
- 禁止 @图片1/@图片2、禁止「从A到B」「转场」「morph」「场景切换」
- 只描述：锚定输入图 + 1 个核心动作（现在时）+ 1 条明确运镜 + 光影氛围 + 约束句

模型规范：
- Kling：只写动作与运镜，外观由图片决定；适合 videoMode=first/last
- Vidu：明确运镜动词，动作幅度与 movement_amplitude 一致（小动作用 small）
- Seedance：以「以输入图为首帧」开头，单条只一种运镜

若提供了 Prompt 库模板，吸收其动作与运镜手法，但必须匹配当前画面主体（人物/戏服/道具/环境），不要照抄无关内容。
若画面为英歌：必须写保持脸谱彩绘、短槌、戏服彩带与参考图一致。
若画面为武术：必须写面部五官/肤色/妆面/发型、服装款式/颜色/纹样/配饰与参考图完全一致，不换脸不换装。

硬性要求：
1. 150-260 字
2. 按目标时长可分段（如 0-2s / 2-5s）
3. 末尾必须包含：面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字
4. 只输出 Prompt 正文，不要解释`;

function buildUserText(params: {
  effectPrompt?: string;
  effectTitle?: string;
  userNote?: string;
  duration?: number;
  frameRole?: string;
}) {
  const roleHint =
    params.frameRole === "last_frame"
      ? "（尾帧生视频 videoMode=last）"
      : params.frameRole === "first_frame"
        ? "（首帧生视频 videoMode=first）"
        : "";
  const parts = [
    `目标时长：${params.duration ?? 5} 秒${roleHint}`,
    params.effectPrompt
      ? `\n## I2V 参考模板：${params.effectTitle ?? "Prompt 库"}\n${params.effectPrompt}`
      : "",
    params.userNote ? `\n## 用户补充\n${params.userNote}` : "",
    "\n请根据上方图片生成单图生视频 I2V Prompt。"
  ];
  return parts.filter(Boolean).join("\n");
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, analyzeImageVideoSchema);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      const tpl = data.effectTitle ? `，参考${data.effectTitle}的动作与运镜` : "";
      return Response.json({
        prompt: `以输入图为首帧，保持人物与背景完全一致。固定机位，人物做单一动作：自然呼吸微动与肩部轻微律动，5秒内完成${tpl}。侧光勾勒轮廓，背景轻微虚化。面部稳定不变形，动作连贯不抽搐，无跳切无闪烁，无水印无文字。`,
        dryRun: true
      });
    }

    const frameUrl = await resolveUserAssetForDmx(user.id, data.frameId);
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
            { type: "text", text: "【输入图】" },
            { type: "image_url", image_url: { url: frameUrl } }
          ]
        }
      ]
    });

    const prompt = result.text.trim();
    if (!prompt) throw new Error("VLM 未返回有效 Prompt");

    if (modelConfig) {
      await prisma.modelConfig.update({
        where: { id: modelConfig.id },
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
