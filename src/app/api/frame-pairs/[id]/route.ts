import { updateFramePairSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, updateFramePairSchema);
    const existing = await prisma.projectFramePair.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } }
    });
    if (!existing) return Response.json({ error: "首尾帧配对不存在" }, { status: 404 });
    const framePair = await prisma.projectFramePair.update({ where: { id: params.id }, data });
    return Response.json({ framePair });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const existing = await prisma.projectFramePair.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } }
    });
    if (!existing) return Response.json({ error: "首尾帧配对不存在" }, { status: 404 });
    await prisma.projectFramePair.delete({ where: { id: params.id } });
    return Response.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
