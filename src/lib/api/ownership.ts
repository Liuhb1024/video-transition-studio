import { prisma } from "@/lib/prisma";

export async function assertUserOwnsProject(userId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId, deletedAt: null },
    select: { id: true }
  });
  if (!project) {
    throw Response.json({ error: "项目不存在" }, { status: 404 });
  }
  return project;
}

export async function assertUserOwnsAssets(userId: string, assetIds: string[]) {
  const unique = [...new Set(assetIds)];
  const count = await prisma.asset.count({ where: { id: { in: unique }, userId } });
  if (count !== unique.length) {
    throw Response.json({ error: "素材不存在或无权使用" }, { status: 403 });
  }
}

export async function assertUserOwnsFramePair(userId: string, framePairId: string, projectId: string) {
  const pair = await prisma.projectFramePair.findFirst({
    where: { id: framePairId, projectId, project: { userId, deletedAt: null } },
    select: { id: true }
  });
  if (!pair) {
    throw Response.json({ error: "帧对不存在" }, { status: 404 });
  }
  return pair;
}

export async function assertUserOwnsResult(userId: string, resultId: string) {
  const result = await prisma.generationResult.findFirst({
    where: { id: resultId, deletedAt: null, task: { project: { userId, deletedAt: null } } },
    select: { id: true }
  });
  if (!result) {
    throw Response.json({ error: "生成结果不存在" }, { status: 404 });
  }
  return result;
}

export async function assertUserOwnsAsset(userId: string, assetId: string) {
  const asset = await prisma.asset.findFirst({ where: { id: assetId, userId }, select: { id: true } });
  if (!asset) {
    throw Response.json({ error: "素材不存在" }, { status: 404 });
  }
  return asset;
}
