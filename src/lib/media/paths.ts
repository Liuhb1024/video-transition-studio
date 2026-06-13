import { toStorageKey } from "@/lib/storage/keys";

export { storageRoot, localPathForKey, toStorageKey } from "@/lib/storage/keys";

export function publicMediaPath(filePath: string | null | undefined) {
  if (!filePath) return null;
  return `/api/media/${toStorageKey(filePath)}`;
}
