import { savePromptSchema } from "@/lib/api/schemas";
import type { Prisma } from "@prisma/client";
import { handleRouteError, jsonNoStore, parseJson, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const prompts = await prisma.promptRecord.findMany({
      where: { userId: user.id },
      include: { template: true, project: true },
      orderBy: { createdAt: "desc" },
      take: 100
    });
    return jsonNoStore({ prompts });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, savePromptSchema);
    const prompt = await prisma.promptRecord.create({
      data: {
        userId: user.id,
        projectId: data.projectId,
        framePairId: data.framePairId,
        templateId: data.templateId,
        prompt: data.prompt,
        variables: data.variables as Prisma.InputJsonValue,
        isFavorite: data.isFavorite
      }
    });
    return Response.json({ prompt }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
