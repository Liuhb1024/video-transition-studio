import { updateProjectSchema } from "@/lib/api/schemas";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const project = await prisma.project.findFirst({
      where: { id: params.id, userId: user.id, deletedAt: null },
      include: {
        assets: { orderBy: { createdAt: "desc" } },
        framePairs: {
          orderBy: { sortOrder: "asc" },
          include: { firstFrame: true, lastFrame: true }
        },
        timelines: { include: { clips: { include: { result: true, asset: true }, orderBy: { sortOrder: "asc" } } } }
      }
    });

    if (!project) {
      return Response.json({ error: "项目不存在" }, { status: 404 });
    }

    return jsonNoStore({
      project: JSON.parse(
        JSON.stringify(
          {
            ...project,
            canvasState: project.canvasState,
            assets: project.assets.map((asset) => ({
              ...asset,
              sizeBytes: Number(asset.sizeBytes),
              imageUrl: publicMediaPath(asset.storagePath),
              thumbnailUrl: publicMediaPath(asset.thumbnailPath ?? asset.storagePath)
            })),
            framePairs: project.framePairs
              .filter((pair) => pair.firstFrame && pair.lastFrame)
              .map((pair) => ({
                ...pair,
                firstFrameUrl: publicMediaPath(pair.firstFrame.storagePath),
                lastFrameUrl: publicMediaPath(pair.lastFrame.storagePath),
                firstFrameThumbnailUrl: publicMediaPath(pair.firstFrame.thumbnailPath),
                lastFrameThumbnailUrl: publicMediaPath(pair.lastFrame.thumbnailPath)
              })),
            timelines: project.timelines.map((timeline) => ({
              ...timeline,
              clips: timeline.clips.map((clip) => ({
                ...clip,
                asset: clip.asset
                  ? { ...clip.asset, sizeBytes: Number(clip.asset.sizeBytes) }
                  : clip.asset,
                result: clip.result
              }))
            }))
          },
          (_key, value) => (typeof value === "bigint" ? Number(value) : value)
        )
      )
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, updateProjectSchema);
    const project = await prisma.project.update({
      where: { id: params.id, userId: user.id },
      data
    });
    return Response.json({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const project = await prisma.project.update({
      where: { id: params.id, userId: user.id },
      data: { deletedAt: new Date(), status: "ARCHIVED" }
    });
    return Response.json({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}
