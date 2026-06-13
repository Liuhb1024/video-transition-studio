import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const task = await prisma.generationTask.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } }
    });
    if (!task) return Response.json({ error: "生成任务不存在" }, { status: 404 });
    const updated = await prisma.generationTask.update({
      where: { id: task.id },
      data: { status: "CANCELLED", progress: 100, completedAt: new Date() }
    });
    return Response.json({ task: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}
