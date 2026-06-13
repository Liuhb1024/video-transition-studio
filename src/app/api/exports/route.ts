import { exportSchema } from "@/lib/api/schemas";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { publicMediaPath } from "@/lib/media/paths";
import { prisma } from "@/lib/prisma";
import { runExportJob } from "@/lib/export/ffmpeg-export";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const projectId = new URL(request.url).searchParams.get("projectId") ?? undefined;
    const jobs = await prisma.exportJob.findMany({
      where: { project: { userId: user.id, deletedAt: null }, ...(projectId ? { projectId } : {}) },
      orderBy: { createdAt: "desc" }
    });
    return jsonNoStore({ jobs: jobs.map((job) => ({ ...job, outputUrl: publicMediaPath(job.outputPath) })) });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, exportSchema);
    const timeline = await prisma.timeline.findFirst({
      where: { id: data.timelineId, projectId: data.projectId, project: { userId: user.id, deletedAt: null } }
    });
    if (!timeline) return Response.json({ error: "时间线不存在" }, { status: 404 });
    const job = await prisma.exportJob.create({ data: { projectId: data.projectId, timelineId: data.timelineId } });
    void runExportJob(job.id).catch(async (error) => {
      await prisma.exportJob.update({
        where: { id: job.id },
        data: { status: "FAILED", progress: 100, errorMessage: error instanceof Error ? error.message : "导出失败" }
      });
    });
    return Response.json({ job }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
