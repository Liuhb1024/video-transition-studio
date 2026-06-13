import { createProjectSchema } from "@/lib/api/schemas";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const projects = await prisma.project.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { framePairs: true } }
      }
    });

    return jsonNoStore({
      projects: projects.map((project) => ({
        id: project.id,
        name: project.name,
        description: project.description,
        status: project.status,
        targetPlatform: project.targetPlatform,
        aspectRatio: project.aspectRatio,
        framePairCount: project._count.framePairs,
        updatedAt: project.updatedAt,
        canvasState: project.canvasState
      }))
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, createProjectSchema);
    const project = await prisma.project.create({
      data: {
        userId: user.id,
        name: data.name,
        description: data.description,
        targetPlatform: data.targetPlatform,
        aspectRatio: data.aspectRatio,
        status: "ACTIVE",
        timelines: { create: { name: "Main Timeline" } }
      },
      include: { timelines: true }
    });

    return Response.json({ project }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
