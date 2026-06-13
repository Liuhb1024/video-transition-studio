import { jsonNoStore } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const templates = await prisma.transitionTemplate.findMany({
    where: category ? { category: category as never } : undefined,
    orderBy: [{ category: "asc" }, { name: "asc" }]
  });
  return jsonNoStore({ templates });
}
