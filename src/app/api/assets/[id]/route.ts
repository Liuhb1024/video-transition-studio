import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const asset = await prisma.asset.findFirst({
      where: { id: params.id, userId: user.id }
    });
    if (!asset) return Response.json({ error: "素材不存在" }, { status: 404 });

    const clipCount = await prisma.timelineClip.count({ where: { assetId: asset.id } });
    if (clipCount > 0) {
      return Response.json({ error: "素材已在时间线中使用，请先从时间线移除" }, { status: 409 });
    }

    await prisma.$transaction([
      prisma.projectFramePair.deleteMany({
        where: { OR: [{ firstFrameId: asset.id }, { lastFrameId: asset.id }] }
      }),
      prisma.asset.delete({ where: { id: asset.id } })
    ]);

    const storage = getStorage();
    await Promise.allSettled([
      storage.delete(asset.storagePath),
      asset.thumbnailPath ? storage.delete(asset.thumbnailPath) : Promise.resolve()
    ]);

    return Response.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
