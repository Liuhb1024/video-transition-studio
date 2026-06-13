import { Queue, Worker, type Job } from "bullmq";
import type { Prisma } from "@prisma/client";
import { pickVideoUnitCost } from "@/lib/models/catalog";
import { getVideoModelCapabilities } from "@/lib/models/video-capabilities";
import { resolveGenerateAudio } from "@/lib/models/seedance-video";
import { createMockEvaluation } from "@/lib/evaluation/mock-evaluator";
import { prisma } from "@/lib/prisma";
import { createGenerationAdapter } from "./adapter-factory";
import type { GenerateRequest } from "./types";

let queue: Queue<GenerateRequest, unknown, string> | null = null;
let worker: Worker<GenerateRequest, unknown, string> | null = null;
let workerStarted = false;

function getConnection() {
  const redisUrl = new URL(process.env.REDIS_URL ?? "redis://127.0.0.1:6379");
  return {
    host: redisUrl.hostname,
    port: Number(redisUrl.port || 6379),
    password: redisUrl.password || undefined,
    maxRetriesPerRequest: null
  };
}

function getGenerationQueue() {
  queue ??= new Queue<GenerateRequest, unknown, string>("generation", { connection: getConnection() });
  return queue;
}

export async function enqueueGeneration(taskId: string, request: GenerateRequest) {
  await getGenerationQueue().add("generate" as never, request, {
    jobId: taskId,
    attempts: 1,
    removeOnComplete: 100,
    removeOnFail: 100
  });
}

async function processGeneration(job: Job<GenerateRequest, unknown, string>) {
  const adapter = createGenerationAdapter(job.data.modelId);
  await prisma.generationTask.update({
    where: { id: job.id },
    data: { status: "PROCESSING", progress: 10, startedAt: new Date() }
  });

  await job.updateProgress(25);
  const result = await adapter.submitTask(String(job.id), job.data);
  const evaluation = createMockEvaluation(String(job.id));
  await job.updateProgress(90);

  await prisma.$transaction(async (tx) => {
    await tx.generationTask.update({
      where: { id: String(job.id) },
      data: { status: "COMPLETED", progress: 100, completedAt: new Date() }
    });
    await tx.generationResult.create({
      data: {
        taskId: String(job.id),
        videoPath: result.videoPath,
        thumbnailPath: result.thumbnailPath,
        durationMs: result.durationMs,
        width: result.width,
        height: result.height,
        score: evaluation.totalScore,
        evaluation
      }
    });
    const task = await tx.generationTask.findUnique({
      where: { id: String(job.id) },
      include: { modelConfig: true }
    });
    if (task) {
      const durationSeconds = (result.durationMs || Number(job.data.params.duration) * 1000 || 4000) / 1000;
      const resolution = String(job.data.params.resolution ?? "720p");
      const hasFrameInput = Boolean(job.data.framePairId);
      const params = (task.modelConfig?.defaultParams ?? {}) as Record<string, unknown>;
      const family = getVideoModelCapabilities(task.modelConfig?.slug ?? "").family;
      const withAudio = resolveGenerateAudio(job.data.params);
      const unitCost =
        pickVideoUnitCost(params, resolution, hasFrameInput, { family, withAudio }) ??
        task.modelConfig?.pricingPerSecond ??
        task.modelConfig?.pricingPerGen ??
        0.01;
      const isPerSecond = Boolean(
        task.modelConfig?.pricingPerSecond ??
          pickVideoUnitCost(params, resolution, hasFrameInput, { family, withAudio })
      );
      const units = isPerSecond ? durationSeconds : 1;
      await tx.costRecord.create({
        data: {
          userId: await getProjectUserId(task.projectId, tx),
          projectId: task.projectId,
          taskId: task.id,
          modelSlug: task.modelConfig?.slug ?? job.data.modelId,
          units,
          unitCost,
          totalCost: Math.round(units * unitCost * 1000) / 1000,
          currency: task.modelConfig?.currency ?? "USD"
        }
      });
      if (task.modelConfigId) {
        await tx.modelConfig.update({
          where: { id: task.modelConfigId },
          data: { callCount: { increment: 1 }, successCount: { increment: 1 } }
        });
      }
    }
  });
}

async function getProjectUserId(projectId: string, tx: Prisma.TransactionClient) {
  const project = await tx.project.findUniqueOrThrow({ where: { id: projectId }, select: { userId: true } });
  return project.userId;
}

export function ensureGenerationWorker() {
  if (workerStarted) return;
  workerStarted = true;

  worker = new Worker<GenerateRequest, unknown, string>(
    "generation",
    async (job) => {
      try {
        await processGeneration(job);
      } catch (error) {
        await prisma.generationTask.update({
          where: { id: String(job.id) },
          data: {
            status: "FAILED",
            progress: 100,
            completedAt: new Date(),
            errorMessage: error instanceof Error ? error.message : "Generation failed"
          }
        });
        const task = await prisma.generationTask.findUnique({ where: { id: String(job.id) } });
        if (task?.modelConfigId) {
          await prisma.modelConfig.update({
            where: { id: task.modelConfigId },
            data: { callCount: { increment: 1 }, failureCount: { increment: 1 } }
          });
        }
        throw error;
      }
    },
    { connection: getConnection(), concurrency: 2 }
  );
}
