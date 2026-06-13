import { analyzeVideoSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { normalizeCorpus } from "@/lib/canvas/video-analysis";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import { resolveUserAssetForDmx, resolveUserMediaUrlForDmx } from "@/lib/media/user-media";
import { MODEL_SLUGS } from "@/lib/models/catalog";
import { prisma } from "@/lib/prisma";

const systemPrompt = `你是专业的短视频转场分析助手。请分析给定参考视频中的转场效果，输出一个 JSON 对象。

必须包含以下结构（字段都要尽量具体、可执行，禁止空泛形容词）：

{
  "durationEstimate": "预估时长，如 3-4秒",
  "aspectRatio": "如 9:16 或 16:9",
  "paceDescription": "节奏：快/慢/由慢到快/由快到慢/变速",
  "styleTags": ["风格标签数组"],
  "subjectDescription": "主体与场景概述",
  "openingFrame": "转场开始前画面的构图、主体、景别",
  "closingFrame": "转场结束后画面的构图、主体、景别",
  "transitionType": "转场类型名称",
  "transitionMechanism": "具体转场机制：画面如何从 A 变成 B（物理/数字过程）",
  "cameraMovement": "主运镜方式（推近/拉远/跟随/环绕/固定/摇镜等）",
  "cameraSecondary": "辅助运镜（可选）",
  "framingStart": "起始景别",
  "framingEnd": "结束景别",
  "lightingChange": "光照变化：色温、明暗、方向",
  "colorGrade": "色调变化",
  "moodShift": "氛围变化",
  "timeline": [
    { "segment": "0-1s", "description": "该时段画面与运镜" },
    { "segment": "1-3s", "description": "转场核心过程" },
    { "segment": "3-4s", "description": "收束到尾帧" }
  ],
  "keyElements": ["关键视觉元素"],
  "whyItWorks": "为什么这个转场有效（1-2句）",
  "borrowPatterns": ["可借鉴的模式"],
  "avoidPatterns": ["首尾帧模式应避免的坑"],
  "generatedPrompt": "仅供参考的 Seedance 草稿，不是最终稿"
}

只输出 JSON，不要 markdown 包裹。`;

function parseAnalysisJson(raw: string) {
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    return JSON.parse(jsonMatch[0]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, analyzeVideoSchema);

    if (process.env.DMXAPI_DRY_RUN === "true") {
      const corpus = normalizeCorpus({
        durationEstimate: "4秒",
        aspectRatio: "9:16",
        paceDescription: "由慢到快",
        styleTags: ["电影感", "人物转场"],
        subjectDescription: "武者从起势动作过渡到收势定格",
        openingFrame: "中景，主体居中，暖色侧光",
        closingFrame: "近景，主体偏左，冷色轮廓光",
        transitionType: "柔光溶解",
        transitionMechanism: "主体轮廓先稳定保持，随后边缘柔化，色温由暖转冷，镜头缓慢推近",
        cameraMovement: "推近",
        lightingChange: "暖色温向冷色温渐变，对比度略升",
        timeline: [
          { segment: "0-1s", description: "保持首帧构图，光线开始扩散" },
          { segment: "1-3s", description: "轮廓溶解，推镜加强" },
          { segment: "3-4s", description: "落位尾帧构图" }
        ],
        keyElements: ["柔光过渡", "推镜", "色温渐变"],
        whyItWorks: "运镜与转场机制同步，主体始终可读",
        borrowPatterns: ["分时段描述", "推镜+溶解组合"],
        avoidPatterns: ["硬切", "主体跳变"],
        generatedPrompt: "@图片1 首帧 @图片2 尾帧…"
      });
      return Response.json({ corpus, dryRun: true });
    }

    const videoUrl = data.assetId
      ? await resolveUserAssetForDmx(user.id, data.assetId)
      : await resolveUserMediaUrlForDmx(user.id, data.videoUrl!);

    const modelConfig = await prisma.modelConfig.findUnique({ where: { slug: MODEL_SLUGS.vlm } });
    const result = await dmxChatCompletion({
      userId: user.id,
      model: modelConfig?.modelId ?? "doubao-seed-2-0-pro-260215",
      temperature: 0.3,
      max_tokens: 4096,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "video_url", video_url: { url: videoUrl } },
            { type: "text", text: "请精细分析这个短视频的转场效果，输出完整 JSON。" }
          ]
        }
      ]
    });

    const parsed = parseAnalysisJson(result.text);
    if (!parsed) throw new Error("无法解析 VLM 返回结果");

    const model = modelConfig;
    if (model) {
      await prisma.modelConfig.update({
        where: { id: model.id },
        data: { callCount: { increment: 1 }, successCount: { increment: 1 } }
      });
    }

    return Response.json({ corpus: normalizeCorpus(parsed), usage: result.usage });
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
