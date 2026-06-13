import { handleRouteError, jsonNoStore, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";
import { dmxChatCompletion } from "@/lib/dmx/chat";

export async function GET() {
  try {
    await requireUser();
    const models = await prisma.modelConfig.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] });
    return jsonNoStore({ models });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const payload = await request.json();
    if (payload.action !== "test-dmx") return Response.json({ error: "不支持的操作" }, { status: 400 });
    const result = await dmxChatCompletion({
      userId: user.id,
      model: "deepseek-v4-pro-guan",
      max_tokens: 10,
      messages: [{ role: "user", content: "reply ok" }]
    });
    return Response.json({ ok: true, text: result.text });
  } catch (error) {
    return handleRouteError(error);
  }
}
