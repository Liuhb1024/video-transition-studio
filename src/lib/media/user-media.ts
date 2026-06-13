import { resolveCosConfig } from "@/lib/integrations/user-config";
import { prisma } from "@/lib/prisma";
import { toStorageKey } from "@/lib/storage/keys";
import { storagePathToUrl } from "./base64";

function normalizeMediaKey(input: string) {
  return toStorageKey(input.replace(/^\/+/, ""));
}

export async function extractMediaKeyFromUrl(url: string, userId?: string) {
  if (url.startsWith("/api/media/")) {
    return normalizeMediaKey(url.slice("/api/media/".length).split("?")[0] ?? "");
  }
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith("/api/media/")) {
      return normalizeMediaKey(parsed.pathname.slice("/api/media/".length));
    }

    const hosts: string[] = [];
    const cdn = process.env.COS_CDN_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    if (cdn) hosts.push(cdn.split("/")[0]!);
    const bucket = process.env.COS_BUCKET;
    const region = process.env.COS_REGION ?? "ap-guangzhou";
    if (bucket) hosts.push(`${bucket}.cos.${region}.myqcloud.com`);

    if (userId) {
      const cos = await resolveCosConfig(userId);
      if (cos) {
        const userCdn = cos.cdnDomain?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
        if (userCdn) hosts.push(userCdn.split("/")[0]!);
        hosts.push(`${cos.bucket}.cos.${cos.region}.myqcloud.com`);
      }
    }

    if (hosts.includes(parsed.hostname)) {
      return normalizeMediaKey(parsed.pathname);
    }
  } catch {
    return null;
  }
  return null;
}

async function findOwnedStoragePath(userId: string, key: string) {
  const normalizedKey = normalizeMediaKey(key);

  const asset = await prisma.asset.findFirst({
    where: {
      userId,
      OR: [{ storagePath: normalizedKey }, { thumbnailPath: normalizedKey }]
    },
    select: { storagePath: true, thumbnailPath: true }
  });
  if (asset) {
    if (normalizeMediaKey(asset.storagePath) === normalizedKey) return asset.storagePath;
    if (asset.thumbnailPath && normalizeMediaKey(asset.thumbnailPath) === normalizedKey) return asset.thumbnailPath;
  }

  const result = await prisma.generationResult.findFirst({
    where: {
      deletedAt: null,
      task: { project: { userId, deletedAt: null } },
      OR: [{ videoPath: normalizedKey }, { thumbnailPath: normalizedKey }]
    },
    select: { videoPath: true, thumbnailPath: true }
  });
  if (result) {
    if (normalizeMediaKey(result.videoPath) === normalizedKey) return result.videoPath;
    if (result.thumbnailPath && normalizeMediaKey(result.thumbnailPath) === normalizedKey) return result.thumbnailPath;
  }

  const exportJob = await prisma.exportJob.findFirst({
    where: {
      project: { userId, deletedAt: null },
      outputPath: normalizedKey
    },
    select: { outputPath: true }
  });
  if (exportJob?.outputPath) return exportJob.outputPath;

  return null;
}

export async function assertUserCanAccessMediaKey(userId: string, key: string) {
  const storagePath = await findOwnedStoragePath(userId, key);
  if (!storagePath) {
    throw new Response(JSON.stringify({ error: "无权访问该媒体" }), {
      status: 403,
      headers: { "Content-Type": "application/json" }
    });
  }
  return storagePath;
}

export async function resolveUserAssetForDmx(userId: string, assetId: string) {
  const asset = await prisma.asset.findFirst({
    where: { id: assetId, userId }
  });
  if (!asset) {
    throw new Response(JSON.stringify({ error: "素材不存在" }), {
      status: 404,
      headers: { "Content-Type": "application/json" }
    });
  }
  return storagePathToUrl(asset.storagePath, userId);
}

export async function resolveUserMediaUrlForDmx(userId: string, url: string) {
  const key = await extractMediaKeyFromUrl(url, userId);
  if (!key) {
    throw new Response(JSON.stringify({ error: "仅支持本系统上传的媒体 URL" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  const storagePath = await assertUserCanAccessMediaKey(userId, key);
  return storagePathToUrl(storagePath, userId);
}
