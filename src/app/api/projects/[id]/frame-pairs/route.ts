import { createFramePairSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { assertUserOwnsAssets } from "@/lib/api/ownership";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, createFramePairSchema);
    const project = await prisma.project.findFirst({ where: { id: params.id, userId: user.id, deletedAt: null } });
    if (!project) return Response.json({ error: "项目不存在" }, { status: 404 });

    await assertUserOwnsAssets(user.id, [data.firstFrameId, data.lastFrameId]);

    const pair = await prisma.projectFramePair.create({
      data: {
        projectId: params.id,
        firstFrameId: data.firstFrameId,
        lastFrameId: data.lastFrameId,
        firstFrameDesc: data.firstFrameDesc,
        lastFrameDesc: data.lastFrameDesc,
        sortOrder: data.sortOrder ?? 0
      }
    });

    return Response.json({ framePair: pair }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
