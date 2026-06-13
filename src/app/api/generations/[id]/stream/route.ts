import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const task = await prisma.generationTask.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } }
    });
    if (!task) {
      return Response.json({ error: "生成任务不存在" }, { status: 404 });
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      start(controller) {
        let closed = false;
        let ticking = false;

        const tick = async () => {
          if (closed || ticking) return;
          ticking = true;
          try {
            const current = await prisma.generationTask.findFirst({
              where: { id: params.id, project: { userId: user.id, deletedAt: null } },
              include: { results: true }
            });
            if (!current) {
              controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error: "生成任务不存在" })}\n\n`));
              closed = true;
              clearInterval(interval);
              controller.close();
              return;
            }
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(current)}\n\n`));
            if (["COMPLETED", "FAILED", "CANCELLED"].includes(current.status)) {
              closed = true;
              clearInterval(interval);
              controller.close();
            }
          } finally {
            ticking = false;
          }
        };

        const interval = setInterval(() => void tick(), 1000);
        void tick();

        request.signal.addEventListener("abort", () => {
          closed = true;
          clearInterval(interval);
          controller.close();
        });
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive"
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
