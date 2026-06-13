import { updateTimelineClipSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, updateTimelineClipSchema);
    const clip = await prisma.timelineClip.findFirst({
      where: { id: params.id, timeline: { project: { userId: user.id, deletedAt: null } } }
    });
    if (!clip) return Response.json({ error: "时间线片段不存在" }, { status: 404 });
    const updated = await prisma.timelineClip.update({ where: { id: params.id }, data });
    return Response.json({ clip: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const clip = await prisma.timelineClip.findFirst({
      where: { id: params.id, timeline: { project: { userId: user.id, deletedAt: null } } }
    });
    if (!clip) return Response.json({ error: "时间线片段不存在" }, { status: 404 });
    await prisma.timelineClip.delete({ where: { id: params.id } });
    return Response.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
