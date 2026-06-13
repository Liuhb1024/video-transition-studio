import { useQuery } from "@tanstack/react-query";

export type ProjectAsset = { id: string; originalName: string; imageUrl?: string | null; thumbnailUrl?: string | null };
export type ProjectData = {
  id: string;
  name: string;
  canvasState?: unknown;
  assets: ProjectAsset[];
  timelines: Array<{ id: string; clips: TimelineClip[] }>;
};
export type TemplateData = { id: string; name: string; category: string; promptTemplate: string; description?: string | null };
export type ResultData = {
  id: string;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  score?: number | null;
  task?: { id: string; modelConfig?: { name?: string } | null } | null;
};
export type TimelineClip = {
  id: string;
  sortOrder: number;
  durationMs: number;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  resultId?: string | null;
};

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: ["canvas-project", projectId],
    queryFn: () => getJson<{ project: ProjectData }>(`/api/projects/${projectId}`).then((data) => data.project)
  });
}

export function useTemplates() {
  return useQuery({
    queryKey: ["canvas-templates"],
    queryFn: () => getJson<{ templates: TemplateData[] }>("/api/templates").then((data) => data.templates)
  });
}

export function useResults(projectId: string) {
  return useQuery({
    queryKey: ["canvas-results", projectId],
    queryFn: () => getJson<{ results: ResultData[] }>(`/api/results?projectId=${projectId}`).then((data) => data.results),
    refetchInterval: 5000
  });
}

export function useTimeline(projectId: string) {
  return useQuery({
    queryKey: ["canvas-timeline", projectId],
    queryFn: () =>
      getJson<{ timeline: { id: string; clips: TimelineClip[] } | null }>(`/api/timelines?projectId=${projectId}`).then(
        (data) => data.timeline
      )
  });
}
