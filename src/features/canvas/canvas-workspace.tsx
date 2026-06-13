"use client";

import { useCallback, useEffect, useRef } from "react";
import { ReactFlow, Background, Controls, MiniMap, ReactFlowProvider, useReactFlow, type IsValidConnection } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./canvas-overrides.css";
import { useQueryClient } from "@tanstack/react-query";
import { MousePointerClick } from "lucide-react";
import { ImagePreviewProvider } from "@/components/image-preview-provider";
import { PromptTextPreviewProvider } from "@/components/prompt-text-preview";
import { CanvasSidebar } from "./sidebar";
import { CanvasTopbar } from "./topbar";
import { CanvasTimeline } from "./timeline";
import { nodeTypes } from "./nodes";
import { useCanvasStore } from "./store";
import { isValidCanvasConnection } from "./connection-rules";
import { hydrateCanvasState, loadCanvasState, parseCanvasState, saveCanvasState, syncCanvasStateToServer } from "./persistence";
import { DRAG_MIME, type DragPayload } from "./types";
import { useProject, useResults } from "./use-canvas-data";

type Props = {
  projectId: string;
  userName?: string | null;
  userEmail?: string | null;
};

function CanvasFlow({ projectId }: { projectId: string }) {
  const { screenToFlowPosition } = useReactFlow();
  const queryClient = useQueryClient();
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  const onNodesChange = useCanvasStore((state) => state.onNodesChange);
  const onEdgesChange = useCanvasStore((state) => state.onEdgesChange);
  const onConnect = useCanvasStore((state) => state.onConnect);
  const addNodeFromPayload = useCanvasStore((state) => state.addNodeFromPayload);
  const bind = useCanvasStore((state) => state.bind);
  const restoreCanvas = useCanvasStore((state) => state.restoreCanvas);
  const syncResultNodes = useCanvasStore((state) => state.syncResultNodes);
  const setSelectedNodeIds = useCanvasStore((state) => state.setSelectedNodeIds);
  const project = useProject(projectId);
  const results = useResults(projectId);
  const timelineId = project.data?.timelines?.[0]?.id;
  const hydratedRef = useRef(false);

  useEffect(() => {
    hydratedRef.current = false;
    restoreCanvas([], []);
    useCanvasStore.setState({ selectedNodeIds: [] });
  }, [projectId, restoreCanvas]);

  useEffect(() => {
    bind({
      projectId,
      timelineId,
      onInvalidate: () => {
        queryClient.invalidateQueries({ queryKey: ["canvas-project", projectId] });
        queryClient.invalidateQueries({ queryKey: ["canvas-results", projectId] });
        queryClient.invalidateQueries({ queryKey: ["canvas-timeline", projectId] });
      }
    });
  }, [bind, projectId, timelineId, queryClient]);

  useEffect(() => {
    if (!project.data || project.data.id !== projectId || hydratedRef.current) return;
    const serverCanvas = parseCanvasState(project.data.canvasState);
    const localCanvas = loadCanvasState(projectId);
    const saved = serverCanvas?.nodes.length ? serverCanvas : localCanvas;
    if (saved) {
      const hydrated = hydrateCanvasState(saved, project.data.assets, results.data ?? []);
      restoreCanvas(hydrated.nodes, hydrated.edges);
      if (hydrated.nodes.length > 0 && !serverCanvas?.nodes.length) {
        void syncCanvasStateToServer(projectId, hydrated.nodes, hydrated.edges);
      }
    }
    hydratedRef.current = true;
  }, [project.data, projectId, restoreCanvas, results.data]);

  useEffect(() => {
    if (!hydratedRef.current || !results.data) return;
    syncResultNodes(results.data);
  }, [results.data, syncResultNodes]);

  useEffect(() => {
    if (!projectId || !hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      saveCanvasState(projectId, nodes, edges);
      void syncCanvasStateToServer(projectId, nodes, edges);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [nodes, edges, projectId]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData(DRAG_MIME);
      if (!raw) return;
      const payload = JSON.parse(raw) as DragPayload;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNodeFromPayload(payload, position);
    },
    [addNodeFromPayload, screenToFlowPosition]
  );

  const isValidConnection = useCallback<IsValidConnection>(
    (edge) => {
      if (!edge.source || !edge.target) return false;
      const source = nodes.find((node) => node.id === edge.source);
      const target = nodes.find((node) => node.id === edge.target);
      if (!source || !target) return false;
      return isValidCanvasConnection({
        source,
        target,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle
      });
    },
    [nodes]
  );

  return (
    <div className="surface-grid relative flex-1" onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={({ nodes: selectedNodes }) => setSelectedNodeIds(selectedNodes.map((node) => node.id))}
        isValidConnection={isValidConnection}
        deleteKeyCode={["Delete", "Backspace"]}
        multiSelectionKeyCode="Shift"
        fitView
        minZoom={0.2}
        maxZoom={2}
        connectionRadius={50}
        proOptions={{ hideAttribution: true }}
        className="bg-transparent"
      >
        <Background gap={20} size={1} color="hsl(var(--border))" />
        <Controls className="!border-border/60 !bg-card/90 !shadow-lg" />
        <MiniMap className="!border-border/60 !bg-card/80" maskColor="hsl(var(--background) / 0.6)" />
      </ReactFlow>
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-xl border border-dashed border-border/70 bg-card/60 px-8 py-6 text-center backdrop-blur">
          <div className="float-pulse mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border bg-card/85 shadow-lg">
            <MousePointerClick className="h-8 w-8 text-primary" />
          </div>
          <p className="mt-4 text-sm font-medium">从左侧拖入工作流节点与素材</p>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">标准链路：首尾帧 → VLM + 完整 Prompt → 生成；抄参考：参考视频 → 分析 → LLM + 骨架 → VLM</p>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-border/50 bg-card/80 px-4 py-1.5 text-[11px] text-muted-foreground shadow-lg backdrop-blur">
        滚轮缩放 · 选中连线 + Delete 删除 · 拖拽 Handle 连线
      </div>
    </div>
  );
}

export function CanvasWorkspace({ projectId, userName, userEmail }: Props) {
  const project = useProject(projectId);
  const timelineId = project.data?.timelines?.[0]?.id;

  if (project.isLoading) {
    return <div className="flex h-screen items-center justify-center"><div className="h-24 w-72 skeleton-block" /></div>;
  }

  if (project.isError || !project.data) {
    return <div className="flex h-screen items-center justify-center text-sm text-destructive">项目加载失败，请返回项目列表重试。</div>;
  }

  return (
    <ImagePreviewProvider>
      <PromptTextPreviewProvider>
        <div className="noise-overlay flex h-screen flex-col overflow-hidden bg-background">
        <CanvasTopbar
          projectId={projectId}
          initialName={project.data.name}
          timelineId={timelineId}
          userName={userName}
          userEmail={userEmail}
        />
        <div className="flex min-h-0 flex-1">
          <CanvasSidebar projectId={projectId} />
          <ReactFlowProvider>
            <CanvasFlow projectId={projectId} />
          </ReactFlowProvider>
        </div>
        <CanvasTimeline projectId={projectId} timelineId={timelineId} />
        </div>
      </PromptTextPreviewProvider>
    </ImagePreviewProvider>
  );
}
