import type { AppEdge, AppNode } from "./types";
import type { ProjectAsset, ResultData } from "./use-canvas-data";

const STORAGE_PREFIX = "vts-canvas:";

export type PersistedCanvas = {
  nodes: AppNode[];
  edges: AppEdge[];
};

export function loadCanvasState(projectId: string): PersistedCanvas | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${projectId}`);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedCanvas;
  } catch {
    return null;
  }
}

export function saveCanvasState(projectId: string, nodes: AppNode[], edges: AppEdge[]) {
  if (typeof window === "undefined" || !projectId) return;
  localStorage.setItem(`${STORAGE_PREFIX}${projectId}`, JSON.stringify({ nodes, edges }));
}

export async function syncCanvasStateToServer(projectId: string, nodes: AppNode[], edges: AppEdge[]) {
  if (!projectId) return;
  try {
    await fetch(`/api/projects/${projectId}/canvas`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges })
    });
  } catch {
    // ignore sync errors; localStorage remains source during editing
  }
}

export function parseCanvasState(raw: unknown): PersistedCanvas | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as { nodes?: unknown; edges?: unknown };
  if (!Array.isArray(value.nodes) || !Array.isArray(value.edges)) return null;
  return { nodes: value.nodes as AppNode[], edges: value.edges as AppEdge[] };
}

export function hydrateCanvasState(
  state: PersistedCanvas,
  assets: ProjectAsset[],
  results: ResultData[] = []
): PersistedCanvas {
  const assetMap = new Map(assets.map((asset) => [asset.id, asset]));
  const resultMap = new Map(results.map((result) => [result.id, result]));
  const nodes = state.nodes
    .filter((node) => {
      if (node.data.kind === "asset") return assetMap.has(node.data.assetId);
      if (node.data.kind === "result") return resultMap.has(node.data.resultId);
      return true;
    })
    .map((node) => {
      if (node.data.kind === "asset") {
        const asset = assetMap.get(node.data.assetId)!;
        return {
          ...node,
          data: {
            ...node.data,
            name: asset.originalName,
            thumbnailUrl: asset.thumbnailUrl,
            url: asset.imageUrl ?? asset.thumbnailUrl
          }
        };
      }
      if (node.data.kind === "result") {
        const result = resultMap.get(node.data.resultId)!;
        return {
          ...node,
          data: {
            ...node.data,
            videoUrl: result.videoUrl,
            thumbnailUrl: result.thumbnailUrl,
            score: result.score,
            modelName: result.task?.modelConfig?.name ?? node.data.modelName
          }
        };
      }
      return node;
    });
  const nodeIds = new Set(nodes.map((node) => node.id));
  const edges = state.edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
  return { nodes, edges };
}
