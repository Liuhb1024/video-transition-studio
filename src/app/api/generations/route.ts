import { generateSchema } from "@/lib/api/schemas";
import type { Prisma } from "@prisma/client";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { assertUserOwnsFramePair } from "@/lib/api/ownership";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";
import { enqueueGeneration, ensureGenerationWorker } from "@/lib/generation/queue";
import type { GenerateRequest } from "@/lib/generation/types";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const projectId = new URL(request.url).searchParams.get("projectId") ?? undefined;
    const tasks = await prisma.generationTask.findMany({
      where: { project: { userId: user.id, deletedAt: null }, ...(projectId ? { projectId } : {}) },
      include: { results: true, template: true, modelConfig: true },
      orderBy: { createdAt: "desc" }
    });
    return jsonNoStore({
      tasks: tasks.map((task) => ({
        ...task,
        results: task.results.map((result) => ({
          ...result,
          videoUrl: publicMediaPath(result.videoPath),
          thumbnailUrl: publicMediaPath(result.thumbnailPath)
        }))
      }))
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    ensureGenerationWorker();
    const data = await parseJson(request, generateSchema);
    const project = await prisma.project.findFirst({ where: { id: data.projectId, userId: user.id, deletedAt: null } });
    if (!project) return Response.json({ error: "项目不存在" }, { status: 404 });

    if (data.framePairId) {
      await assertUserOwnsFramePair(user.id, data.framePairId, data.projectId);
    }

    const modelConfig =
      (await prisma.modelConfig.findUnique({ where: { slug: data.modelId } })) ??
      (await prisma.modelConfig.findFirst({ where: { modelId: data.modelId } }));
    const task = await prisma.generationTask.create({
      data: {
        projectId: data.projectId,
        framePairId: data.framePairId,
        templateId: data.templateId,
        modelConfigId: modelConfig?.id,
        status: "QUEUED",
        prompt: data.promptText,
        parameters: data.params as Prisma.InputJsonValue,
        progress: 0,
        queuedAt: new Date()
      }
    });

    const generateRequest: GenerateRequest = {
      userId: user.id,
      projectId: data.projectId,
      framePairId: data.framePairId,
      templateId: data.templateId,
      promptText: data.promptText,
      modelId: modelConfig?.modelId ?? "mock-transition-v1",
      params: data.params ?? {}
    };
    try {
      await enqueueGeneration(task.id, generateRequest);
    } catch {
      await prisma.generationTask.update({
        where: { id: task.id },
        data: { status: "FAILED", errorMessage: "任务入队失败，请检查 Redis" }
      });
      return Response.json({ error: "任务入队失败，请检查 Redis" }, { status: 503 });
    }
    return Response.json({ task }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
