import { handleRouteError, requireUser } from "@/lib/api/http";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { enqueueGeneration, ensureGenerationWorker } from "@/lib/generation/queue";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    ensureGenerationWorker();
    const original = await prisma.generationTask.findFirst({
      where: { id: params.id, project: { userId: user.id, deletedAt: null } },
      include: { modelConfig: true }
    });
    if (!original) return Response.json({ error: "生成任务不存在" }, { status: 404 });
    const task = await prisma.generationTask.create({
      data: {
        projectId: original.projectId,
        framePairId: original.framePairId,
        templateId: original.templateId,
        modelConfigId: original.modelConfigId,
        status: "QUEUED",
        prompt: original.prompt,
        parameters: (original.parameters ?? {}) as Prisma.InputJsonValue,
        retryCount: original.retryCount + 1,
        queuedAt: new Date()
      }
    });
    await enqueueGeneration(task.id, {
        userId: user.id,
        projectId: task.projectId,
        framePairId: task.framePairId ?? undefined,
        templateId: task.templateId ?? undefined,
        promptText: task.prompt,
        modelId: original.modelConfig?.modelId ?? "mock-transition-v1",
        params: task.parameters as Record<string, unknown>
      });
    return Response.json({ task }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
