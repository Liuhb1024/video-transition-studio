import { editImageSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { publicMediaPath } from "@/lib/media/paths";
import { createImageThumbnail } from "@/lib/media/thumbnails";
import { prisma } from "@/lib/prisma";
import { createImageAdapter } from "@/lib/image/adapters";
import { getImageModelCapabilities } from "@/lib/models/image-capabilities";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, editImageSchema);
    const assets = await prisma.asset.findMany({
      where: { id: { in: data.assetIds }, userId: user.id, type: "IMAGE" }
    });
    if (assets.length !== data.assetIds.length) return Response.json({ error: "部分素材不存在" }, { status: 404 });

    if (data.projectId) {
      const project = await prisma.project.findFirst({
        where: { id: data.projectId, userId: user.id, deletedAt: null }
      });
      if (!project) return Response.json({ error: "项目不存在" }, { status: 404 });
    }

    const modelSlug = data.modelSlug ?? "doubao-seedream-5-lite";
    const mode = data.mode ?? "enhance";
    const caps = getImageModelCapabilities(modelSlug);
    if (!caps.modes.includes(mode)) {
      return Response.json({ error: "当前模型不支持该功能模式" }, { status: 400 });
    }
    if (mode === "fusion" && assets.length < caps.fusionMinAssets) {
      return Response.json({ error: "多图融合至少需要选择 2 张图片" }, { status: 400 });
    }
    if (assets.length > caps.maxAssets) {
      return Response.json({ error: `当前模型最多支持 ${caps.maxAssets} 张输入图片` }, { status: 400 });
    }

    const inputAssets = mode === "fusion" ? assets : [assets[0]];
    const model = await prisma.modelConfig.findUnique({ where: { slug: modelSlug } });
    const adapter = createImageAdapter(modelSlug, model?.modelId);
    const result = await adapter.edit({
      assetPaths: inputAssets.map((asset) => asset.storagePath),
      prompt: data.prompt,
      projectId: data.projectId,
      userId: user.id,
      mode,
      aspectRatio: data.aspectRatio
    });

    const thumbnailPath = await createImageThumbnail(result.storagePath);

    const asset = await prisma.asset.create({
      data: {
        userId: user.id,
        projectId: data.projectId ?? assets[0].projectId,
        type: "IMAGE",
        originalName: `${mode}-${assets[0].originalName}`,
        mimeType: result.mimeType,
        sizeBytes: BigInt(result.sizeBytes),
        width: result.width,
        height: result.height,
        storagePath: result.storagePath,
        thumbnailPath,
        sourceAssetId: assets[0].id,
        metadata: { modelSlug, prompt: data.prompt, mode }
      }
    });

    if (model) {
      await prisma.$transaction([
        prisma.modelConfig.update({ where: { id: model.id }, data: { callCount: { increment: 1 }, successCount: { increment: 1 } } }),
        prisma.costRecord.create({
          data: {
            userId: user.id,
            projectId: asset.projectId,
            modelSlug,
            units: 1,
            unitCost: model.pricingPerGen ?? 0,
            totalCost: model.pricingPerGen ?? 0,
            currency: model.currency
          }
        })
      ]);
    }

    return Response.json(
      {
        asset: {
          ...asset,
          sizeBytes: Number(asset.sizeBytes),
          imageUrl: publicMediaPath(asset.storagePath),
          thumbnailUrl: publicMediaPath(thumbnailPath)
        }
      },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
