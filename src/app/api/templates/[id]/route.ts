import { jsonNoStore } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const template = await prisma.transitionTemplate.findUnique({ where: { id: params.id } });
  if (!template) return Response.json({ error: "Template not found" }, { status: 404 });
  return jsonNoStore({ template });
}
