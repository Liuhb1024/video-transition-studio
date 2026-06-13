"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { FolderPlus, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProjectCard } from "@/components/layout/project-card";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { DashboardAnalytics } from "@/components/dashboard/dashboard-analytics";
import { EmptyState } from "@/components/app-shell";
import { showToast } from "@/lib/toast";
import type { DashboardStats } from "@/lib/dashboard/stats";

type ProjectSummary = {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  targetPlatform?: string | null;
  aspectRatio: string;
  framePairCount: number;
  updatedAt: string;
  canvasState?: unknown;
};

async function fetchProjects() {
  const response = await fetch("/api/projects");
  if (!response.ok) throw new Error("加载项目失败");
  return response.json() as Promise<{ projects: ProjectSummary[] }>;
}

function greeting(name?: string | null) {
  const h = new Date().getHours();
  const label = h < 6 ? "凌晨好" : h < 12 ? "早上好" : h < 18 ? "下午好" : "晚上好";
  return name ? `${label}，${name}` : label;
}

export function ProjectsClient({
  stats,
  userName,
  userEmail
}: {
  stats: DashboardStats;
  userName?: string | null;
  userEmail?: string | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["projects", userId],
    queryFn: fetchProjects,
    enabled: status === "authenticated" && Boolean(userId)
  });

  const createProject = useMutation({
    mutationFn: async (form: FormData) => {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          description: form.get("description"),
          targetPlatform: form.get("targetPlatform"),
          aspectRatio: form.get("aspectRatio") || "9:16"
        })
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "创建项目失败");
      }
      const payload = await response.json();
      return payload.project as { id: string };
    },
    onSuccess: (project) => {
      formRef.current?.reset();
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["projects", userId] });
      router.push(`/projects/${project.id}`);
    },
    onError: (err) => showToast.error(err instanceof Error ? err.message : "创建项目失败")
  });

  const deleteProject = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("删除项目失败");
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["projects", userId] })
  });

  const projects = data?.projects ?? [];
  const latestProject = projects[0];
  const sparkline = stats.activity.map((d) => d.count);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">工作台</p>
          <h1 className="text-2xl font-semibold tracking-tight">👋 {greeting(userName)}</h1>
          {userEmail ? <p className="mt-1 text-xs text-muted-foreground">{userEmail}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => void refetch()} disabled={isFetching} aria-label="刷新">
            <RefreshCw className={isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          </Button>
          {latestProject && (
            <Button variant="outline" onClick={() => router.push(`/projects/${latestProject.id}`)}>
              继续编辑
            </Button>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shimmer-button gap-2">
                <Plus className="h-4 w-4" />
                新建项目
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FolderPlus className="h-5 w-5" />
                  新建项目
                </DialogTitle>
                <DialogDescription>创建后将直接进入画布工作区。</DialogDescription>
              </DialogHeader>
              <form
                ref={formRef}
                onSubmit={(event) => {
                  event.preventDefault();
                  createProject.mutate(new FormData(event.currentTarget));
                }}
                className="space-y-3"
              >
                <Input name="name" placeholder="项目名称" required />
                <Input name="targetPlatform" placeholder="目标平台（可选）如：抖音 / 小红书" />
                <Input name="aspectRatio" placeholder="画面比例" defaultValue="9:16" />
                <Textarea name="description" placeholder="项目描述（可选）" rows={3} />
                <DialogFooter>
                  <Button type="submit" disabled={createProject.isPending}>
                    {createProject.isPending ? "创建中…" : "创建并进入画布"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          tone="blue"
          title="创作概览"
          items={[
            { label: "项目数", value: String(stats.projectCount) },
            { label: "成片数", value: String(stats.resultCount), hint: "已生成视频结果" }
          ]}
          action={
            <Button size="sm" variant="secondary" className="h-6 px-2 text-[10px]" onClick={() => setOpen(true)}>
              新建
            </Button>
          }
        />
        <DashboardStatCard
          tone="green"
          title="生成统计"
          items={[
            { label: "累计生成", value: String(stats.taskCount) },
            { label: "本月生成", value: String(stats.monthTaskCount) }
          ]}
          sparkline={sparkline.length > 0 ? sparkline : undefined}
        />
        <DashboardStatCard
          tone="amber"
          title="成本统计"
          items={[
            { label: "累计成本", value: `$${stats.totalCost.toFixed(2)}` },
            { label: "本月成本", value: `$${stats.monthCost.toFixed(2)}` }
          ]}
        />
        <DashboardStatCard
          tone="rose"
          title="Prompt 资产"
          items={[
            { label: "可用条目", value: String(stats.promptAssetCount) },
            { label: "模型种类", value: String(stats.modelUsage.length), hint: "已调用过的模型" }
          ]}
        />
      </div>

      <DashboardAnalytics stats={stats} />

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">我的项目</h2>
          <span className="text-xs text-muted-foreground">{projects.length} 个项目</span>
        </div>

        {status === "loading" || isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton-block aspect-[16/10] rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            title="项目加载失败"
            description={error instanceof Error ? error.message : "请重新登录后再试。"}
            action={
              <Button asChild>
                <Link href="/login?callbackUrl=/projects">重新登录</Link>
              </Button>
            }
          />
        ) : projects.length === 0 ? (
          <EmptyState
            title="还没有项目"
            description="创建第一个项目，在画布中连接首尾帧或 I2V 节点开始创作。"
            action={
              <Button onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                新建项目
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
                aspectRatio={project.aspectRatio}
                framePairCount={project.framePairCount}
                updatedAt={project.updatedAt}
                canvasState={project.canvasState}
                onDelete={() => {
                  if (window.confirm(`确定删除项目「${project.name}」？`)) deleteProject.mutate(project.id);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
