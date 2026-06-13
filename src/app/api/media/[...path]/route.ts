import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { requireUser, handleRouteError } from "@/lib/api/http";
import { assertUserCanAccessMediaKey } from "@/lib/media/user-media";
import { getStorageForUser, userUsesCosStorage } from "@/lib/storage";
import { localPathForKey, storageRoot } from "@/lib/storage/keys";

export const runtime = "nodejs";

const contentTypes: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

export async function GET(_request: Request, { params }: { params: { path: string[] } }) {
  try {
    const user = await requireUser();
    const relativePath = params.path.join("/");
    await assertUserCanAccessMediaKey(user.id, relativePath);

    if (await userUsesCosStorage(user.id)) {
      const storage = await getStorageForUser(user.id);
      const url = storage.publicUrl(relativePath);
      if (url?.startsWith("http")) return Response.redirect(url, 307);
    }

    const root = path.resolve(storageRoot());
    const filePath = path.resolve(localPathForKey(relativePath));

    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      return Response.json({ error: "Invalid media path" }, { status: 400 });
    }

    const fileStat = await stat(filePath);
    const stream = createReadStream(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return new Response(stream as unknown as BodyInit, {
      headers: {
        "Content-Type": contentTypes[ext] ?? "application/octet-stream",
        "Content-Length": String(fileStat.size),
        "Cache-Control": "private, max-age=3600"
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
