import { renderPromptSchema } from "@/lib/api/schemas";
import { handleRouteError, parseJson, requireUser } from "@/lib/api/http";
import { renderPromptTemplate } from "@/lib/prompt/render";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = await parseJson(request, renderPromptSchema);
    const template = await prisma.transitionTemplate.findUnique({ where: { id: data.templateId } });
    if (!template) return Response.json({ error: "Template not found" }, { status: 404 });

    const framePair = data.framePairId
      ? await prisma.projectFramePair.findFirst({
          where: { id: data.framePairId, project: { userId: user.id, deletedAt: null } }
        })
      : null;

    const prompt = renderPromptTemplate(template.promptTemplate, {
      first_frame_desc: framePair?.firstFrameDesc,
      last_frame_desc: framePair?.lastFrameDesc,
      transition_action: template.name,
      ...data.variables
    });

    return Response.json({ prompt });
  } catch (error) {
    return handleRouteError(error);
  }
}
