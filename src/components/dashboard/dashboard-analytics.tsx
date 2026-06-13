"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { modelColor, type DashboardStats } from "@/lib/dashboard/stats";

type Tab = "trend" | "model-daily" | "model-rank";

export function DashboardAnalytics({ stats }: { stats: DashboardStats }) {
  const [tab, setTab] = useState<Tab>("trend");
  const maxActivity = Math.max(...stats.activity.map((d) => d.count), 1);
  const maxDaily = Math.max(...stats.dailyByModel.map((d) => d.total), 1);
  const maxModelCount = Math.max(...stats.modelUsage.map((m) => m.count), 1);

  const modelSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const day of stats.dailyByModel) {
      for (const slug of Object.keys(day.models)) set.add(slug);
    }
    return Array.from(set);
  }, [stats.dailyByModel]);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "trend", label: "生成趋势" },
    { key: "model-daily", label: "模型调用分布" },
    { key: "model-rank", label: "模型调用排行" }
  ];

  return (
    <div className="rounded-xl border border-border/60 bg-card/80 p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap gap-1 border-b border-border/50 pb-3">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              tab === item.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "trend" && (
        <div>
          {stats.activity.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">暂无生成记录，创建项目开始创作</p>
          ) : (
            <div className="flex h-40 items-end gap-2">
              {stats.activity.map((item) => (
                <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-medium text-foreground">{item.count}</span>
                  <div
                    className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                    style={{ height: `${Math.max(8, (item.count / maxActivity) * 100)}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">{item.day}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "model-daily" && (
        <div>
          {stats.dailyByModel.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">暂无模型调用数据</p>
          ) : (
            <>
              <div className="flex h-44 items-end gap-2">
                {stats.dailyByModel.map((day) => (
                  <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-col justify-end" style={{ height: "140px" }}>
                      <div
                        className="flex w-full flex-col-reverse overflow-hidden rounded-t-md"
                        style={{ height: `${Math.max(8, (day.total / maxDaily) * 100)}%` }}
                      >
                        {modelSlugs.map((slug) => {
                          const count = day.models[slug] ?? 0;
                          if (!count) return null;
                          return (
                            <div
                              key={slug}
                              className="w-full"
                              style={{
                                height: `${(count / day.total) * 100}%`,
                                backgroundColor: modelColor(slug)
                              }}
                              title={`${slug}: ${count}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{day.day}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {modelSlugs.map((slug) => (
                  <span key={slug} className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: modelColor(slug) }} />
                    {slug.replace("doubao-seedance-2-0-fast-260128", "seedance").slice(0, 16)}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === "model-rank" && (
        <div className="space-y-3">
          {stats.modelUsage.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">暂无模型调用数据</p>
          ) : (
            stats.modelUsage.map((model) => (
              <div key={model.slug}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium">{model.name}</span>
                  <span className="text-muted-foreground">
                    {model.count} 次 · ${model.cost.toFixed(2)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(model.count / maxModelCount) * 100}%`, backgroundColor: modelColor(model.slug) }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
