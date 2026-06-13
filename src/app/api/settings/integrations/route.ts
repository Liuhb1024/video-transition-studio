import { z } from "zod";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { dmxChatCompletion } from "@/lib/dmx/chat";
import {
  getIntegrationView,
  saveUserIntegration
} from "@/lib/integrations/user-config";
import { getStorageForUser, invalidateUserStorageCache } from "@/lib/storage";

const saveSchema = z.object({
  dmxApiKey: z.string().optional().nullable(),
  dmxBaseUrl: z.string().optional().nullable(),
  useOwnCos: z.boolean().optional(),
  cosSecretId: z.string().optional().nullable(),
  cosSecretKey: z.string().optional().nullable(),
  cosBucket: z.string().optional().nullable(),
  cosRegion: z.string().optional().nullable(),
  cosPrefix: z.string().optional().nullable(),
  cosCdnDomain: z.string().optional().nullable()
});

const actionSchema = z.object({
  action: z.enum(["test-dmx", "test-cos"])
});

export async function GET() {
  try {
    const user = await requireUser();
    const integration = await getIntegrationView(user.id);
    return jsonNoStore({ integration });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, saveSchema);
    await saveUserIntegration(user.id, data);
    invalidateUserStorageCache(user.id);
    const integration = await getIntegrationView(user.id);
    return jsonNoStore({ integration });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, actionSchema);

    if (data.action === "test-dmx") {
      const result = await dmxChatCompletion({
        userId: user.id,
        model: "deepseek-v4-pro-guan",
        max_tokens: 10,
        messages: [{ role: "user", content: "reply ok" }]
      });
      return jsonNoStore({ ok: true, text: result.text });
    }

    const storage = await getStorageForUser(user.id);
    if (storage.id !== "cos") {
      return Response.json({ error: "请先启用并保存 COS 配置" }, { status: 400 });
    }
    const testKey = `__healthcheck/${user.id}/${Date.now()}.txt`;
    await storage.put(testKey, Buffer.from("ok"), "text/plain");
    await storage.delete(testKey);
    return jsonNoStore({ ok: true, text: "COS 读写正常" });
  } catch (error) {
    return handleRouteError(error);
  }
}
