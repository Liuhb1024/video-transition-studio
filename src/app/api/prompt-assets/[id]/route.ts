import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    await requireUser();
    const prompt = await prisma.promptAsset.findUnique({
      where: { id: params.id }
    });

    if (!prompt) {
      return Response.json({ error: "Prompt 资产不存在" }, { status: 404 });
    }

    return Response.json({ prompt });
  } catch (error) {
    return handleRouteError(error);
  }
}
