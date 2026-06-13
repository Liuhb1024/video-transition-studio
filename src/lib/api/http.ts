import { getServerSession } from "next-auth";
import { ZodError, type ZodSchema } from "zod";
import { authOptions } from "@/lib/auth";

export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Response(JSON.stringify({ error: "未登录或登录已过期" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  return session.user;
}

export async function parseJson<T>(request: Request, schema: ZodSchema<T>) {
  try {
    const payload = await request.json();
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw Response.json({ error: "请求参数有误", issues: error.issues }, { status: 400 });
    }
    throw Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
}

export function handleRouteError(error: unknown) {
  if (error instanceof Response) {
    return error;
  }
  const message =
    error instanceof Error
      ? error.message
      : error && typeof error === "object" && "message" in error && typeof error.message === "string"
        ? error.message
        : "服务器内部错误";
  console.error("[api]", message);
  const publicMessage = process.env.NODE_ENV === "production" ? "服务器内部错误" : message;
  return Response.json({ error: publicMessage }, { status: 500 });
}

export function jsonNoStore(payload: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store");
  return Response.json(payload, { ...init, headers });
}
