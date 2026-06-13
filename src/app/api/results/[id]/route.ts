import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const result = await prisma.generationResult.findFirst({
      where: { id: params.id, task: { project: { userId: user.id, deletedAt: null } } }
    });
    if (!result) return Response.json({ error: "生成结果不存在" }, { status: 404 });
    const updated = await prisma.generationResult.update({ where: { id: params.id }, data: { deletedAt: new Date() } });
    return Response.json({ result: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}
