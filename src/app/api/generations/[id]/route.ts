import { handleRouteError, jsonNoStore, requireUser } from "@/lib/api/http";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const task = await prisma.generationTask.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } },
      include: { results: true, template: true, modelConfig: true }
    });
    if (!task) return Response.json({ error: "生成任务不存在" }, { status: 404 });
    return jsonNoStore({
      task: {
        ...task,
        results: task.results.map((result) => ({
          ...result,
          videoUrl: publicMediaPath(result.videoPath),
          thumbnailUrl: publicMediaPath(result.thumbnailPath)
        }))
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
