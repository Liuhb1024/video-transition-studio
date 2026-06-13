import { saveCanvasSchema } from "@/lib/api/schemas";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findFirst({
      where: { id: params.id, userId: user.id, deletedAt: null },
      select: { canvasState: true }
    });
    if (!project) return Response.json({ error: "项目不存在" }, { status: 404 });
    return jsonNoStore({ canvasState: project.canvasState });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, saveCanvasSchema);
    const project = await prisma.project.findFirst({
      where: { id: params.id, userId: user.id, deletedAt: null },
      select: { id: true }
    });
    if (!project) return Response.json({ error: "项目不存在" }, { status: 404 });

    await prisma.project.update({
      where: { id: project.id },
      data: { canvasState: data as object }
    });

    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
