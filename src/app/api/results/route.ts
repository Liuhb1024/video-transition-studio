import { handleRouteError, jsonNoStore, requireUser } from "@/lib/api/http";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const projectId = url.searchParams.get("projectId") ?? undefined;
    const sort = url.searchParams.get("sort") === "score" ? { score: "desc" as const } : { createdAt: "desc" as const };

    const results = await prisma.generationResult.findMany({
      where: {
        deletedAt: null,
        task: { project: { userId: user.id, deletedAt: null }, ...(projectId ? { projectId } : {}) }
      },
      include: { task: { include: { modelConfig: true, template: true } } },
      orderBy: sort
    });

    return jsonNoStore({
      results: results.map((result) => ({
        ...result,
        videoUrl: publicMediaPath(result.videoPath),
        thumbnailUrl: publicMediaPath(result.thumbnailPath)
      }))
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
