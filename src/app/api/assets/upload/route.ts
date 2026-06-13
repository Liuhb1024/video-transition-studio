import { getServerSession } from "next-auth";
import sharp from "sharp";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";
import { buildObjectKeyForUser } from "@/lib/integrations/user-config";
import { getStorageForUser } from "@/lib/storage";

export const runtime = "nodejs";

const imageTypes = ["image/png", "image/jpeg", "image/webp"] as const;
const videoTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"] as const;
const maxImageSize = 20 * 1024 * 1024;
const maxVideoSize = 500 * 1024 * 1024;

const fileSchema = z
  .object({
    type: z.string(),
    size: z.number()
  })
  .refine(
    (file) =>
      (imageTypes as readonly string[]).includes(file.type)
        ? file.size <= maxImageSize
        : (videoTypes as readonly string[]).includes(file.type) && file.size <= maxVideoSize,
    "不支持的文件类型或文件过大"
  );

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return Response.json({ error: "请先登录" }, { status: 401 });

  const limit = checkRateLimit(`upload:${session.user.id}`, 30, 60_000);
  if (!limit.ok) {
    return Response.json(
      { error: "上传过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const projectId = formData.get("projectId");

  if (!(file instanceof File)) return Response.json({ error: "缺少文件" }, { status: 400 });

  if (typeof projectId === "string" && projectId) {
    const owned = await prisma.project.findFirst({
      where: { id: projectId, userId: session.user.id, deletedAt: null }
    });
    if (!owned) return Response.json({ error: "项目不存在" }, { status: 404 });
  }

  const validation = fileSchema.safeParse({ type: file.type, size: file.size });
  if (!validation.success) {
    return Response.json(
      { error: "仅支持 PNG/JPG/WEBP 图片或 MP4/MOV/AVI/WEBM 视频；图片最大 20MB，视频最大 500MB。" },
      { status: 400 }
    );
  }

  const isVideo = (videoTypes as readonly string[]).includes(file.type);
  const buffer = Buffer.from(await file.arrayBuffer());
  const now = new Date();
  const storage = await getStorageForUser(session.user.id);
  const extension = file.name.split(".").pop() ?? (isVideo ? "mp4" : "png");
  const baseName = crypto.randomUUID();
  const storagePath = await buildObjectKeyForUser(session.user.id, [
    "users",
    session.user.id,
    String(now.getFullYear()),
    String(now.getMonth() + 1),
    `${baseName}.${extension}`
  ]);
  await storage.put(storagePath, buffer, file.type);

  let width: number | null = null;
  let height: number | null = null;
  let thumbnailPath: string | null = null;

  if (!isVideo) {
    const metadata = await sharp(buffer).metadata();
    width = metadata.width ?? null;
    height = metadata.height ?? null;
    thumbnailPath = await buildObjectKeyForUser(session.user.id, [
      "users",
      session.user.id,
      String(now.getFullYear()),
      String(now.getMonth() + 1),
      `${baseName}.thumb.webp`
    ]);
    const thumbBuffer = await sharp(buffer).resize({ width: 360, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    await storage.put(thumbnailPath, thumbBuffer, "image/webp");
  }

  const asset = await prisma.asset.create({
    data: {
      userId: session.user.id,
      projectId: typeof projectId === "string" && projectId ? projectId : null,
      type: isVideo ? "VIDEO" : "IMAGE",
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: BigInt(file.size),
      width,
      height,
      storagePath,
      thumbnailPath,
      metadata: isVideo ? { kind: "video" } : { kind: "image" }
    }
  });

  return Response.json({
    id: asset.id,
    originalName: asset.originalName,
    type: asset.type,
    mimeType: asset.mimeType,
    sizeBytes: Number(asset.sizeBytes),
    width: asset.width,
    height: asset.height,
    url: publicMediaPath(asset.storagePath),
    thumbnailUrl: publicMediaPath(asset.thumbnailPath)
  });
}
