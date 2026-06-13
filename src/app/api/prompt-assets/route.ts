import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const difficulty = searchParams.get("difficulty");

  const where = {
    isActive: true,
    ...(category ? { category } : {}),
    ...(difficulty ? { difficulty } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { promptZh: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } }
          ]
        }
      : {})
  };

  const prompts = await prisma.promptAsset.findMany({
    where,
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      category: true,
      tags: true,
      title: true,
      promptZh: true,
      promptEn: true,
      description: true,
      difficulty: true,
      source: true,
      referenceUrl: true,
      usageCount: true
    }
  });

  const grouped = prompts.reduce<Record<string, typeof prompts>>((acc, prompt) => {
    if (!acc[prompt.category]) acc[prompt.category] = [];
    acc[prompt.category].push(prompt);
    return acc;
  }, {});

  return Response.json({ prompts, grouped, total: prompts.length });
}
