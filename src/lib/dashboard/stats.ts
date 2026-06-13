import { prisma } from "@/lib/prisma";

export type DashboardStats = {
  projectCount: number;
  taskCount: number;
  monthTaskCount: number;
  resultCount: number;
  totalCost: number;
  monthCost: number;
  promptAssetCount: number;
  activity: Array<{ day: string; count: number }>;
  modelUsage: Array<{ slug: string; name: string; count: number; cost: number }>;
  dailyByModel: Array<{ day: string; total: number; models: Record<string, number> }>;
};

const MODEL_COLORS: Record<string, string> = {
  "kling-v3": "#38bdf8",
  "viduq3-pro": "#a78bfa",
  "doubao-seedance-2-0-fast-260128": "#fbbf24",
  seedance: "#fbbf24",
  mock: "#94a3b8"
};

export function modelColor(slug: string) {
  const key = Object.keys(MODEL_COLORS).find((k) => slug.includes(k) || k.includes(slug));
  return key ? MODEL_COLORS[key] : "#34d399";
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const since14 = new Date(Date.now() - 14 * 86400000);

  const [
    projectCount,
    taskCount,
    monthTaskCount,
    resultCount,
    costAgg,
    monthCostAgg,
    promptAssetCount,
    recentTasks,
    costByModel,
    tasksByModel
  ] = await Promise.all([
    prisma.project.count({ where: { userId, deletedAt: null } }),
    prisma.generationTask.count({ where: { project: { userId, deletedAt: null } } }),
    prisma.generationTask.count({
      where: { project: { userId, deletedAt: null }, createdAt: { gte: startOfMonth } }
    }),
    prisma.generationResult.count({
      where: { task: { project: { userId, deletedAt: null } }, deletedAt: null }
    }),
    prisma.costRecord.aggregate({ where: { userId }, _sum: { totalCost: true } }),
    prisma.costRecord.aggregate({ where: { userId, billedAt: { gte: startOfMonth } }, _sum: { totalCost: true } }),
    prisma.promptAsset.count({ where: { isActive: true } }),
    prisma.generationTask.findMany({
      where: { project: { userId, deletedAt: null }, createdAt: { gte: since14 } },
      orderBy: { createdAt: "asc" },
      select: {
        createdAt: true,
        modelConfig: { select: { slug: true, name: true } }
      }
    }),
    prisma.costRecord.groupBy({
      by: ["modelSlug"],
      where: { userId },
      _sum: { totalCost: true },
      _count: { _all: true }
    }),
    prisma.generationTask.groupBy({
      by: ["modelConfigId"],
      where: { project: { userId, deletedAt: null }, modelConfigId: { not: null } },
      _count: { _all: true }
    })
  ]);

  const modelConfigs = await prisma.modelConfig.findMany({
    where: { id: { in: tasksByModel.map((t) => t.modelConfigId!).filter(Boolean) } },
    select: { id: true, slug: true, name: true }
  });
  const configMap = new Map(modelConfigs.map((m) => [m.id, m]));

  const byDay: Record<string, number> = {};
  const byDayModel: Record<string, Record<string, number>> = {};

  for (const task of recentTasks) {
    const day = task.createdAt.toISOString().slice(5, 10);
    const slug = task.modelConfig?.slug ?? "unknown";
    byDay[day] = (byDay[day] ?? 0) + 1;
    if (!byDayModel[day]) byDayModel[day] = {};
    byDayModel[day][slug] = (byDayModel[day][slug] ?? 0) + 1;
  }

  const modelUsageMap = new Map<string, { slug: string; name: string; count: number; cost: number }>();

  for (const row of tasksByModel) {
    if (!row.modelConfigId) continue;
    const cfg = configMap.get(row.modelConfigId);
    if (!cfg) continue;
    modelUsageMap.set(cfg.slug, {
      slug: cfg.slug,
      name: cfg.name,
      count: row._count._all,
      cost: modelUsageMap.get(cfg.slug)?.cost ?? 0
    });
  }

  for (const row of costByModel) {
    const existing = modelUsageMap.get(row.modelSlug);
    if (existing) {
      existing.cost = Number(row._sum.totalCost ?? 0);
    } else {
      modelUsageMap.set(row.modelSlug, {
        slug: row.modelSlug,
        name: row.modelSlug,
        count: row._count._all,
        cost: Number(row._sum.totalCost ?? 0)
      });
    }
  }

  const modelUsage = Array.from(modelUsageMap.values()).sort((a, b) => b.count - a.count);

  return {
    projectCount,
    taskCount,
    monthTaskCount,
    resultCount,
    totalCost: Number(costAgg._sum.totalCost ?? 0),
    monthCost: Number(monthCostAgg._sum.totalCost ?? 0),
    promptAssetCount,
    activity: Object.entries(byDay).map(([day, count]) => ({ day, count })),
    modelUsage,
    dailyByModel: Object.entries(byDayModel).map(([day, models]) => ({
      day,
      total: Object.values(models).reduce((a, b) => a + b, 0),
      models
    }))
  };
}
