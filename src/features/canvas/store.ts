import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange
} from "@xyflow/react";
import type { VideoAnalysisCorpus } from "@/lib/canvas/video-analysis";
import type {
  AppEdge,
  AppNode,
  DragPayload,
  GenerationNodeData,
  LlmPromptNodeData,
  ResultNodeData,
  VideoAnalyzeNodeData,
  VlmPromptNodeData,
  I2vPromptNodeData,
  VideoFrameMode
} from "./types";
import type { ResultData } from "./use-canvas-data";
import { normalizeGenerationStatus, isActiveGenerationStatus } from "./types";
import { applyConnectionBinding, isValidCanvasConnection, resolveDurationFromPromptChain, revokeConnectionBinding } from "./connection-rules";

const taskSubscriptions = new Map<string, EventSource>();

function closeTaskSubscription(taskId: string) {
  taskSubscriptions.get(taskId)?.close();
  taskSubscriptions.delete(taskId);
}

type Binding = {
  projectId: string;
  timelineId?: string;
  onInvalidate?: () => void;
};

type CanvasState = {
  nodes: AppNode[];
  edges: AppEdge[];
  selectedNodeIds: string[];
  projectId: string;
  timelineId?: string;
  onInvalidate?: () => void;
  bind: (binding: Binding) => void;
  setSelectedNodeIds: (ids: string[]) => void;
  onNodesChange: (changes: NodeChange<AppNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<AppEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  addNodeFromPayload: (payload: DragPayload, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, partial: Partial<AppNode["data"]>) => void;
  removeNode: (id: string) => void;
  removeAssetNodes: (assetId: string) => void;
  removeResultNodes: (resultId: string) => void;
  syncResultNodes: (results: ResultData[]) => void;
  restoreCanvas: (nodes: AppNode[], edges: AppEdge[]) => void;
  applyPromptToSelectedNode: (promptText: string) => boolean;
  runVideoAnalysis: (nodeId: string) => Promise<void>;
  runLlmPrompt: (nodeId: string) => Promise<void>;
  runVlmPrompt: (nodeId: string) => Promise<void>;
  runI2vPrompt: (nodeId: string) => Promise<void>;
  runGeneration: (nodeId: string) => Promise<void>;
};

const newId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `n_${Date.now()}_${Math.random()}`);

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function getConnectedSource(get: () => CanvasState, targetId: string, targetHandle: string) {
  const edge = get().edges.find((item) => item.target === targetId && item.targetHandle === targetHandle);
  if (!edge) return null;
  return get().nodes.find((node) => node.id === edge.source) ?? null;
}

function resolvePromptSource(get: () => CanvasState, generationNodeId: string) {
  const edge = get().edges.find((item) => item.target === generationNodeId && item.targetHandle === "prompt");
  if (!edge) return null;
  const source = get().nodes.find((node) => node.id === edge.source);
  if (!source || (source.data.kind !== "vlm-prompt" && source.data.kind !== "i2v-prompt")) return null;
  const text = source.data.promptText?.trim();
  if (!text) return null;
  return { promptNodeId: source.id, promptText: text };
}

function assetIdFromNode(node: AppNode | null | undefined) {
  if (!node || node.data.kind !== "asset") return null;
  return node.data.assetId;
}

function clearBindingsForRemovedEdges(
  edges: AppEdge[],
  removedEdgeIds: string[],
  nodes: AppNode[],
  updateNodeData: CanvasState["updateNodeData"]
) {
  for (const edgeId of removedEdgeIds) {
    const edge = edges.find((item) => item.id === edgeId);
    if (!edge?.targetHandle) continue;
    const source = nodes.find((node) => node.id === edge.source);
    const target = nodes.find((node) => node.id === edge.target);
    if (!source || !target) continue;
    const revoke = revokeConnectionBinding(source, target, edge.targetHandle);
    if (revoke) updateNodeData(target.id, revoke);
  }
}

export function isGenerationReady(data: GenerationNodeData, nodeId: string, nodes: AppNode[], edges: AppEdge[]) {
  const promptEdge = edges.find((edge) => edge.target === nodeId && edge.targetHandle === "prompt");
  if (!promptEdge) return false;
  const promptNode = nodes.find((node) => node.id === promptEdge.source);
  if (!promptNode || (promptNode.data.kind !== "vlm-prompt" && promptNode.data.kind !== "i2v-prompt")) return false;
  if (!promptNode.data.promptText?.trim()) return false;
  const mode = data.videoMode ?? "both";
  if (mode === "first") return Boolean(data.firstFrameId);
  if (mode === "last") return Boolean(data.lastFrameId);
  return Boolean(data.firstFrameId && data.lastFrameId);
}

function syncPromptToGenerations(promptNodeId: string, get: () => CanvasState, updateNodeData: CanvasState["updateNodeData"]) {
  const source = get().nodes.find((node) => node.id === promptNodeId);
  if (!source || (source.data.kind !== "vlm-prompt" && source.data.kind !== "i2v-prompt")) return;
  for (const edge of get().edges.filter((item) => item.source === promptNodeId && item.sourceHandle === "prompt")) {
    const target = get().nodes.find((node) => node.id === edge.target);
    if (target?.data.kind === "generation") {
      updateNodeData(target.id, { llmNodeId: promptNodeId });
    }
  }
}

function syncAssetBindings(assetNodeId: string, get: () => CanvasState, updateNodeData: CanvasState["updateNodeData"]) {
  const assetNode = get().nodes.find((node) => node.id === assetNodeId);
  if (!assetNode || assetNode.data.kind !== "asset") return;
  const asset = assetNode.data;

  const invalidEdges = get().edges.filter((edge) => {
    if (edge.source !== assetNodeId || !edge.targetHandle) return false;
    if (edge.targetHandle === "first-frame" && asset.role !== "first_frame") return true;
    if (edge.targetHandle === "last-frame" && asset.role !== "last_frame") return true;
    return false;
  });
  if (invalidEdges.length > 0) {
    clearBindingsForRemovedEdges(get().edges, invalidEdges.map((edge) => edge.id), get().nodes, updateNodeData);
    useCanvasStore.setState({
      edges: get().edges.filter((edge) => !invalidEdges.some((item) => item.id === edge.id))
    });
  }

  for (const edge of get().edges.filter((item) => item.source === assetNodeId)) {
    const target = get().nodes.find((node) => node.id === edge.target);
    if (target?.data.kind === "i2v-prompt" && edge.targetHandle === "single-frame") {
      updateNodeData(target.id, { linkedAssetId: asset.assetId, linkedFrameRole: asset.role });
    }
    if (target?.data.kind !== "generation") continue;
    const patch: Partial<GenerationNodeData> = {};
    if (edge.targetHandle === "first-frame") {
      patch.firstFrameId = asset.role === "first_frame" ? asset.assetId : undefined;
    }
    if (edge.targetHandle === "last-frame") {
      patch.lastFrameId = asset.role === "last_frame" ? asset.assetId : undefined;
    }
    if (Object.keys(patch).length > 0) updateNodeData(target.id, patch);
  }
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeIds: [],
  projectId: "",
  timelineId: undefined,
  onInvalidate: undefined,

  bind: ({ projectId, timelineId, onInvalidate }) => set({ projectId, timelineId, onInvalidate }),

  setSelectedNodeIds: (ids) => set({ selectedNodeIds: ids }),

  onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),

  onEdgesChange: (changes) => {
    const removedIds = changes.filter((change) => change.type === "remove").map((change) => change.id);
    if (removedIds.length > 0) {
      clearBindingsForRemovedEdges(get().edges, removedIds, get().nodes, get().updateNodeData);
    }
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },

  onConnect: (connection) => {
    const { nodes, edges } = get();
    const source = nodes.find((node) => node.id === connection.source);
    const target = nodes.find((node) => node.id === connection.target);
    if (!source || !target || !connection.targetHandle) return;

    if (
      !isValidCanvasConnection({
        source,
        target,
        sourceHandle: connection.sourceHandle,
        targetHandle: connection.targetHandle
      })
    ) {
      return;
    }

    const replaced = edges.filter(
      (edge) => !(edge.target === connection.target && edge.targetHandle === connection.targetHandle)
    );
    const dropped = edges.filter(
      (edge) => edge.target === connection.target && edge.targetHandle === connection.targetHandle
    );
    if (dropped.length > 0) {
      clearBindingsForRemovedEdges(edges, dropped.map((edge) => edge.id), nodes, get().updateNodeData);
    }

    const binding = applyConnectionBinding(source, target, connection.targetHandle);
    if (binding) get().updateNodeData(target.id, binding);

    set({ edges: addEdge({ ...connection, animated: true }, replaced) });
  },

  addNodeFromPayload: (payload, position) => {
    let node: AppNode;
    const id = newId();
    if (payload.type === "asset") {
      node = {
        id,
        type: "asset",
        position,
        data: { kind: "asset", assetId: payload.assetId, name: payload.name, thumbnailUrl: payload.thumbnailUrl, url: payload.url, role: "first_frame" }
      };
    } else if (payload.type === "template") {
      node = {
        id,
        type: "template",
        position,
        data: { kind: "template", templateId: payload.templateId, name: payload.name, category: payload.category, promptTemplate: payload.promptTemplate }
      };
    } else if (payload.type === "reference-video") {
      node = { id, type: "reference-video", position, data: { kind: "reference-video" } };
    } else if (payload.type === "video-analyze") {
      node = {
        id,
        type: "video-analyze",
        position,
        data: { kind: "video-analyze", status: "idle", progress: 0 }
      };
    } else if (payload.type === "llm-prompt") {
      node = {
        id,
        type: "llm-prompt",
        position,
        data: { kind: "llm-prompt", status: "idle", modelSlug: "deepseek-v4-pro-guan" }
      };
    } else if (payload.type === "vlm-prompt") {
      node = {
        id,
        type: "vlm-prompt",
        position,
        data: { kind: "vlm-prompt", status: "idle" }
      };
    } else if (payload.type === "i2v-prompt") {
      node = {
        id,
        type: "i2v-prompt",
        position,
        data: { kind: "i2v-prompt", status: "idle" }
      };
    } else if (payload.type === "effect-prompt") {
      node = {
        id,
        type: "effect-prompt",
        position,
        data: {
          kind: "effect-prompt",
          promptId: payload.promptId,
          title: payload.title,
          promptZh: payload.promptZh,
          category: payload.category
        }
      };
    } else if (payload.type === "transition-prompt") {
      node = {
        id,
        type: "transition-prompt",
        position,
        data: {
          kind: "transition-prompt",
          variant: payload.variant,
          refId: payload.refId,
          title: payload.title,
          category: payload.category,
          promptText: payload.promptText,
          difficulty: payload.difficulty
        }
      };
    } else if (payload.type === "result") {
      node = {
        id,
        type: "result",
        position,
        data: { kind: "result", resultId: payload.resultId, videoUrl: payload.videoUrl, thumbnailUrl: payload.thumbnailUrl, score: payload.score, modelName: payload.modelName }
      };
    } else {
      node = {
        id,
        type: "generation",
        position,
        data: {
          kind: "generation",
          status: "idle",
          progress: 0,
          modelSlug: "kling-v3",
          resolution: "pro",
          duration: 5,
          aspectRatio: "adaptive",
          generateAudio: false,
          videoMode: "both"
        }
      };
    }
    set({ nodes: [...get().nodes, node] });
  },

  updateNodeData: (id, partial) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id !== id) return node;
        const next = { ...node.data, ...partial } as AppNode["data"];
        for (const [key, value] of Object.entries(partial)) {
          if (value === undefined) delete (next as Record<string, unknown>)[key];
        }
        return { ...node, data: next };
      })
    });
    if ("role" in partial) syncAssetBindings(id, get, get().updateNodeData);
    if ("promptText" in partial) syncPromptToGenerations(id, get, get().updateNodeData);
  },

  removeNode: (id) => {
    const { nodes, edges } = get();
    const removedEdges = edges.filter((edge) => edge.source === id || edge.target === id);
    if (removedEdges.length > 0) {
      clearBindingsForRemovedEdges(edges, removedEdges.map((edge) => edge.id), nodes, get().updateNodeData);
    }
    set({
      nodes: nodes.filter((node) => node.id !== id),
      edges: edges.filter((edge) => edge.source !== id && edge.target !== id)
    });
  },

  removeAssetNodes: (assetId) => {
    const drop = new Set(get().nodes.filter((node) => node.data.kind === "asset" && node.data.assetId === assetId).map((node) => node.id));
    if (drop.size === 0) return;
    const { nodes, edges } = get();
    const removedEdges = edges.filter((edge) => drop.has(edge.source) || drop.has(edge.target));
    if (removedEdges.length > 0) {
      clearBindingsForRemovedEdges(edges, removedEdges.map((edge) => edge.id), nodes, get().updateNodeData);
    }
    set({
      nodes: nodes.filter((node) => !drop.has(node.id)),
      edges: edges.filter((edge) => !drop.has(edge.source) && !drop.has(edge.target))
    });
  },

  removeResultNodes: (resultId) => {
    const drop = new Set(get().nodes.filter((node) => node.data.kind === "result" && node.data.resultId === resultId).map((node) => node.id));
    if (drop.size === 0) return;
    const { nodes, edges } = get();
    const removedEdges = edges.filter((edge) => drop.has(edge.source) || drop.has(edge.target));
    if (removedEdges.length > 0) {
      clearBindingsForRemovedEdges(edges, removedEdges.map((edge) => edge.id), nodes, get().updateNodeData);
    }
    set({
      nodes: nodes.filter((node) => !drop.has(node.id)),
      edges: edges.filter((edge) => !drop.has(edge.source) && !drop.has(edge.target))
    });
  },

  syncResultNodes: (results) => {
    const map = new Map(results.map((result) => [result.id, result]));
    set({
      nodes: get()
        .nodes.filter((node) => node.data.kind !== "result" || map.has(node.data.resultId))
        .map((node) => {
          if (node.data.kind !== "result") return node;
          const fresh = map.get(node.data.resultId)!;
          return {
            ...node,
            data: {
              ...node.data,
              videoUrl: fresh.videoUrl,
              thumbnailUrl: fresh.thumbnailUrl,
              score: fresh.score,
              modelName: fresh.task?.modelConfig?.name ?? node.data.modelName
            }
          };
        })
    });
  },

  restoreCanvas: (nodes, edges) => set({ nodes, edges }),

  applyPromptToSelectedNode: (promptText) => {
    const target = get().nodes.find(
      (node) =>
        get().selectedNodeIds.includes(node.id) &&
        (node.data.kind === "llm-prompt" || node.data.kind === "vlm-prompt" || node.data.kind === "i2v-prompt")
    );
    if (!target) return false;
    get().updateNodeData(target.id, { promptText: promptText.trim(), status: "done" });
    return true;
  },

  runVideoAnalysis: async (nodeId) => {
    const updateNodeData = get().updateNodeData;
    const node = get().nodes.find((item) => item.id === nodeId);
    if (!node || node.data.kind !== "video-analyze") return;

    const videoNode = getConnectedSource(get, nodeId, "video");
    const videoRef = videoNode?.data.kind === "reference-video" ? videoNode.data : null;
    if (!videoRef?.videoUrl && !videoRef?.assetId) {
      updateNodeData(nodeId, { status: "failed", error: "请先连接参考视频节点并上传视频" } as Partial<VideoAnalyzeNodeData>);
      return;
    }

    try {
      updateNodeData(nodeId, { status: "running", progress: 10, error: undefined } as Partial<VideoAnalyzeNodeData>);
      const result = await postJson<{ corpus: VideoAnalysisCorpus }>("/api/prompts/analyze-video", {
        assetId: videoRef.assetId,
        videoUrl: videoRef.assetId ? undefined : videoRef.videoUrl ?? undefined
      });
      updateNodeData(nodeId, { status: "done", progress: 100, corpus: result.corpus, error: undefined } as Partial<VideoAnalyzeNodeData>);
    } catch (error) {
      updateNodeData(nodeId, {
        status: "failed",
        error: error instanceof Error ? error.message.slice(0, 200) : "分析失败"
      } as Partial<VideoAnalyzeNodeData>);
    }
  },

  runLlmPrompt: async (nodeId) => {
    const updateNodeData = get().updateNodeData;
    const node = get().nodes.find((item) => item.id === nodeId);
    if (!node || node.data.kind !== "llm-prompt") return;
    const data = node.data;

    const analysisNode = getConnectedSource(get, nodeId, "analysis");
    const corpus = analysisNode?.data.kind === "video-analyze" ? analysisNode.data.corpus : undefined;
    if (!corpus) {
      updateNodeData(nodeId, { status: "failed", error: "请先连接视频分析节点并完成分析" } as Partial<LlmPromptNodeData>);
      return;
    }

    const duration = resolveDurationFromPromptChain(get().edges, get().nodes, nodeId, 5);

    try {
      updateNodeData(nodeId, { status: "running", error: undefined } as Partial<LlmPromptNodeData>);
      const result = await postJson<{ prompt: string }>("/api/prompts/optimize", {
        analysis: corpus,
        templatePrompt: data.templatePrompt,
        userNote: data.userNote,
        duration
      });
      updateNodeData(nodeId, { status: "done", promptText: result.prompt, error: undefined } as Partial<LlmPromptNodeData>);
    } catch (error) {
      updateNodeData(nodeId, {
        status: "failed",
        error: error instanceof Error ? error.message.slice(0, 200) : "生成失败"
      } as Partial<LlmPromptNodeData>);
    }
  },

  runVlmPrompt: async (nodeId) => {
    const updateNodeData = get().updateNodeData;
    const node = get().nodes.find((item) => item.id === nodeId);
    if (!node || node.data.kind !== "vlm-prompt") return;
    const data = node.data;

    const firstNode = getConnectedSource(get, nodeId, "first-frame");
    const lastNode = getConnectedSource(get, nodeId, "last-frame");
    const firstFrameId = assetIdFromNode(firstNode);
    const lastFrameId = assetIdFromNode(lastNode);
    if (!firstFrameId || !lastFrameId) {
      updateNodeData(nodeId, { status: "failed", error: "请连接首帧与尾帧素材节点" } as Partial<VlmPromptNodeData>);
      return;
    }

    const llmNode = getConnectedSource(get, nodeId, "llm");
    const llmDraft = llmNode?.data.kind === "llm-prompt" ? llmNode.data.promptText?.trim() : undefined;
    const effectNode = getConnectedSource(get, nodeId, "effect");
    const effectPrompt =
      effectNode?.data.kind === "effect-prompt"
        ? effectNode.data.promptZh
        : effectNode?.data.kind === "transition-prompt" && effectNode.data.variant === "full"
          ? effectNode.data.promptText
          : undefined;
    const effectTitle =
      effectNode?.data.kind === "effect-prompt"
        ? effectNode.data.title
        : effectNode?.data.kind === "transition-prompt" && effectNode.data.variant === "full"
          ? effectNode.data.title
          : undefined;

    const genEdge = get().edges.find((edge) => edge.source === nodeId && edge.sourceHandle === "prompt");
    const genNode = genEdge ? get().nodes.find((item) => item.id === genEdge.target) : null;
    const duration = genNode?.data.kind === "generation" ? genNode.data.duration : 5;

    try {
      updateNodeData(nodeId, { status: "running", error: undefined } as Partial<VlmPromptNodeData>);
      const result = await postJson<{ prompt: string }>("/api/prompts/analyze-frames", {
        firstFrameId,
        lastFrameId,
        llmDraft,
        effectPrompt,
        effectTitle,
        userNote: data.userNote,
        duration
      });
      updateNodeData(nodeId, { status: "done", promptText: result.prompt, error: undefined } as Partial<VlmPromptNodeData>);
    } catch (error) {
      updateNodeData(nodeId, {
        status: "failed",
        error: error instanceof Error ? error.message.slice(0, 200) : "生成失败"
      } as Partial<VlmPromptNodeData>);
    }
  },

  runI2vPrompt: async (nodeId) => {
    const updateNodeData = get().updateNodeData;
    const node = get().nodes.find((item) => item.id === nodeId);
    if (!node || node.data.kind !== "i2v-prompt") return;
    const data = node.data;

    const frameNode = getConnectedSource(get, nodeId, "single-frame");
    const frameId = assetIdFromNode(frameNode);
    if (!frameId) {
      updateNodeData(nodeId, { status: "failed", error: "请连接单帧素材节点" } as Partial<I2vPromptNodeData>);
      return;
    }
    const frameRole = frameNode?.data.kind === "asset" ? frameNode.data.role : data.linkedFrameRole;

    const templateNode = getConnectedSource(get, nodeId, "template");
    const effectPrompt =
      templateNode?.data.kind === "effect-prompt"
        ? templateNode.data.promptZh
        : templateNode?.data.kind === "transition-prompt" && templateNode.data.variant === "full"
          ? templateNode.data.promptText
          : undefined;
    const effectTitle =
      templateNode?.data.kind === "effect-prompt"
        ? templateNode.data.title
        : templateNode?.data.kind === "transition-prompt" && templateNode.data.variant === "full"
          ? templateNode.data.title
          : undefined;

    const genEdge = get().edges.find((edge) => edge.source === nodeId && edge.sourceHandle === "prompt");
    const genNode = genEdge ? get().nodes.find((item) => item.id === genEdge.target) : null;
    const duration = genNode?.data.kind === "generation" ? genNode.data.duration : 5;

    try {
      updateNodeData(nodeId, { status: "running", error: undefined } as Partial<I2vPromptNodeData>);
      const result = await postJson<{ prompt: string }>("/api/prompts/analyze-image-video", {
        frameId,
        frameRole,
        effectPrompt,
        effectTitle,
        userNote: data.userNote,
        duration
      });
      updateNodeData(nodeId, { status: "done", promptText: result.prompt, error: undefined } as Partial<I2vPromptNodeData>);
    } catch (error) {
      updateNodeData(nodeId, {
        status: "failed",
        error: error instanceof Error ? error.message.slice(0, 200) : "生成失败"
      } as Partial<I2vPromptNodeData>);
    }
  },

  runGeneration: async (nodeId) => {
    const { projectId, updateNodeData, nodes, edges } = get();
    const node = nodes.find((item) => item.id === nodeId);
    if (!node || node.data.kind !== "generation") return;
    const data = node.data;
    if (isActiveGenerationStatus(data.status)) return;
    const mode: VideoFrameMode = data.videoMode ?? "both";

    if (!isGenerationReady(data, nodeId, nodes, edges)) {
      const msg =
        mode === "first"
          ? "缺少首帧或未连接 Prompt 节点"
          : mode === "last"
            ? "缺少尾帧或未连接 Prompt 节点"
            : "缺少首尾帧或未连接 Prompt 节点";
      updateNodeData(nodeId, { status: "FAILED", error: msg });
      return;
    }

    const resolved = resolvePromptSource(get, nodeId);
    if (!resolved) {
      updateNodeData(nodeId, { status: "FAILED", error: "请连接 VLM/I2V 节点并生成 Prompt" });
      return;
    }

    const firstFrameId = data.firstFrameId ?? data.lastFrameId!;
    const lastFrameId = data.lastFrameId ?? data.firstFrameId!;

    try {
      updateNodeData(nodeId, { status: "QUEUED", progress: 5, error: undefined, llmNodeId: resolved.promptNodeId });

      const pairRes = await postJson<{ framePair: { id: string } }>(`/api/projects/${projectId}/frame-pairs`, {
        firstFrameId,
        lastFrameId,
        sortOrder: 0
      });

      const taskRes = await postJson<{ task: { id: string } }>("/api/generations", {
        projectId,
        framePairId: pairRes.framePair.id,
        promptText: resolved.promptText,
        modelId: data.modelSlug,
        params: {
          duration: data.duration,
          resolution: data.resolution,
          quality_mode: data.resolution,
          ratio: data.aspectRatio,
          generate_audio: data.generateAudio === true,
          video_mode: mode
        }
      });

      updateNodeData(nodeId, { taskId: taskRes.task.id, status: "QUEUED", progress: 10 });
      if (data.taskId) closeTaskSubscription(data.taskId);
      get().onInvalidate?.();
      subscribeTask(taskRes.task.id, nodeId, get);
    } catch (error) {
      updateNodeData(nodeId, { status: "FAILED", error: error instanceof Error ? error.message.slice(0, 200) : "生成失败" });
    }
  }
}));

function subscribeTask(taskId: string, nodeId: string, get: () => CanvasState, attempt = 0) {
  closeTaskSubscription(taskId);
  const source = new EventSource(`/api/generations/${taskId}/stream`);
  taskSubscriptions.set(taskId, source);

  source.onmessage = async (event) => {
    try {
      const node = get().nodes.find((item) => item.id === nodeId);
      if (!node || node.data.kind !== "generation" || node.data.taskId !== taskId) {
        source.close();
        taskSubscriptions.delete(taskId);
        return;
      }
      const task = JSON.parse(event.data) as { status: string; progress?: number };
      const status = normalizeGenerationStatus(task.status);
      get().updateNodeData(nodeId, { status, progress: task.progress ?? 0 });
      if (status === "COMPLETED") {
        source.close();
        taskSubscriptions.delete(taskId);
        await attachResult(taskId, nodeId, get);
        get().onInvalidate?.();
      } else if (status === "FAILED" || status === "CANCELLED") {
        source.close();
        taskSubscriptions.delete(taskId);
        get().onInvalidate?.();
      }
    } catch (error) {
      console.warn("[canvas] SSE 消息解析失败:", error);
    }
  };

  source.onerror = () => {
    source.close();
    taskSubscriptions.delete(taskId);
    const node = get().nodes.find((item) => item.id === nodeId);
    const status = node?.data.kind === "generation" ? node.data.status : null;
    if (!status || !isActiveGenerationStatus(status)) return;

    if (attempt < 3) {
      const delay = (attempt + 1) * 2000;
      setTimeout(() => subscribeTask(taskId, nodeId, get, attempt + 1), delay);
      return;
    }

    get().updateNodeData(nodeId, { status: "FAILED", error: "连接中断，请重试" });
  };
}

async function attachResult(taskId: string, nodeId: string, get: () => CanvasState, attempt = 0) {
  try {
    const res = await fetch(`/api/results?projectId=${get().projectId}`);
    if (!res.ok) return;
    const payload = (await res.json()) as {
      results: Array<{ id: string; videoUrl?: string | null; thumbnailUrl?: string | null; score?: number | null; task?: { id: string; modelConfig?: { name?: string } | null } }>;
    };
    const match = payload.results.find((result) => result.task?.id === taskId);
    if (!match) {
      if (attempt < 8) {
        window.setTimeout(() => attachResult(taskId, nodeId, get, attempt + 1), 800);
        return;
      }
      return;
    }
    const resultData: ResultNodeData = {
      kind: "result",
      resultId: match.id,
      videoUrl: match.videoUrl,
      thumbnailUrl: match.thumbnailUrl,
      score: match.score,
      modelName: match.task?.modelConfig?.name
    };
    const existing = get().nodes.find((node) => node.data.kind === "result" && node.data.resultId === match.id);
    if (existing) {
      get().updateNodeData(existing.id, resultData);
      return;
    }
    const genNode = get().nodes.find((item) => item.id === nodeId);
    const position = genNode ? { x: genNode.position.x, y: genNode.position.y + 240 } : { x: 0, y: 0 };
    const resultNode: AppNode = { id: newId(), type: "result", position, data: resultData };
    useCanvasStore.setState((state) => ({
      nodes: [...state.nodes, resultNode],
      edges: [...state.edges, { id: newId(), source: nodeId, target: resultNode.id, animated: true }]
    }));
  } catch (error) {
    console.warn("[canvas] attachResult 失败:", error);
  }
}
