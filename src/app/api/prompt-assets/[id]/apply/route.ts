import { handleRouteError, requireUser } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  try {
    await requireUser();
    const prompt = await prisma.promptAsset.update({
      where: { id: params.id },
      data: { usageCount: { increment: 1 } }
    });
    return Response.json({ prompt });
  } catch (error) {
    return handleRouteError(error);
  }
}
