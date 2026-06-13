import path from "node:path";
import { existsSync } from "node:fs";
import { getStorage, getStorageForUser, readStorageBuffer } from "@/lib/storage";
import { localPathForKey, toStorageKey } from "@/lib/storage/keys";

const mimeByExt: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".bmp": "image/bmp",
  ".tiff": "image/tiff",
  ".gif": "image/gif"
};

function hasLocalCopy(storagePath: string) {
  if (path.isAbsolute(storagePath) && existsSync(storagePath)) return true;
  return existsSync(localPathForKey(toStorageKey(storagePath)));
}

export async function fileToDataUrl(storagePath: string, userId?: string) {
  const ext = path.extname(toStorageKey(storagePath)).toLowerCase();
  const mime = mimeByExt[ext] ?? "application/octet-stream";
  const buffer = await readStorageBuffer(storagePath, userId);
  if (buffer.length > 30 * 1024 * 1024) {
    throw new Error("Image is larger than the 30MB DMXAPI limit");
  }
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

export async function storagePathToUrl(storagePath: string, userId?: string) {
  const storage = userId ? await getStorageForUser(userId) : getStorage();
  const key = toStorageKey(storagePath);
  if (storage.id === "cos" && !hasLocalCopy(storagePath)) {
    const url = storage.publicUrl(key);
    if (url) return url;
  }
  return fileToDataUrl(storagePath, userId);
}
