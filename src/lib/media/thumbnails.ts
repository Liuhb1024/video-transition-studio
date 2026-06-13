import sharp from "sharp";
import { getStorage, readStorageBuffer } from "@/lib/storage";
import { toStorageKey } from "@/lib/storage/keys";

export async function createImageThumbnail(storagePath: string) {
  const storage = getStorage();
  const key = toStorageKey(storagePath);
  const buffer = await readStorageBuffer(storagePath);
  const thumbBuffer = await sharp(buffer).resize({ width: 360, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  const thumbKey = `${key.replace(/\.[^.]+$/, "")}.thumb.webp`;
  await storage.put(thumbKey, thumbBuffer, "image/webp");
  return thumbKey;
}
