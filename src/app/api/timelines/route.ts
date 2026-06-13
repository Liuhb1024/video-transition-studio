import { timelineClipSchema } from "@/lib/api/schemas";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { assertUserOwnsAsset, assertUserOwnsResult } from "@/lib/api/ownership";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const projectId = new URL(request.url).searchParams.get("projectId");
    if (!projectId) return Response.json({ error: "projectId is required" }, { status: 400 });
    const timeline = await prisma.timeline.findFirst({
      where: { projectId, project: { userId: user.id, deletedAt: null } },
      include: { clips: { include: { result: true, asset: true }, orderBy: { sortOrder: "asc" } } }
    });
    return jsonNoStore({
      timeline: timeline && {
        ...timeline,
        clips: timeline.clips.map((clip) => ({
          ...clip,
          videoUrl: publicMediaPath(clip.result?.videoPath ?? clip.asset?.storagePath),
          thumbnailUrl: publicMediaPath(clip.result?.thumbnailPath ?? clip.asset?.thumbnailPath)
        }))
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, timelineClipSchema);
    const timeline = await prisma.timeline.findFirst({
      where: { id: data.timelineId, project: { userId: user.id, deletedAt: null } }
    });
    if (!timeline) return Response.json({ error: "时间线不存在" }, { status: 404 });
    if (data.resultId) await assertUserOwnsResult(user.id, data.resultId);
    if (data.assetId) await assertUserOwnsAsset(user.id, data.assetId);
    const clip = await prisma.timelineClip.create({
      data: {
        timelineId: data.timelineId,
        resultId: data.resultId,
        assetId: data.assetId,
        startMs: data.startMs,
        durationMs: data.durationMs,
        sortOrder: data.sortOrder
      }
    });
    return Response.json({ clip }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
