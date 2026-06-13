"use client";

import { useId, useMemo } from "react";
import type { AppEdge, AppNode, AppNodeData } from "./types";

const NODE_W = 224;
const NODE_H = 108;

const kindColors: Record<AppNodeData["kind"], { fill: string; accent: string }> = {
  asset: { fill: "#064e3b", accent: "#34d399" },
  template: { fill: "#3b0764", accent: "#a78bfa" },
  "reference-video": { fill: "#431407", accent: "#fb923c" },
  "video-analyze": { fill: "#083344", accent: "#22d3ee" },
  "llm-prompt": { fill: "#3b0764", accent: "#c084fc" },
  "effect-prompt": { fill: "#422006", accent: "#fbbf24" },
  "transition-prompt": { fill: "#3b0764", accent: "#c084fc" },
  "vlm-prompt": { fill: "#083344", accent: "#22d3ee" },
  "i2v-prompt": { fill: "#431407", accent: "#fb923c" },
  generation: { fill: "#0c4a6e", accent: "#38bdf8" },
  result: { fill: "#422006", accent: "#fbbf24" }
};

function computeBounds(nodes: AppNode[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + NODE_W);
    maxY = Math.max(maxY, node.position.y + NODE_H);
  }
  const pad = 48;
  return {
    minX: minX - pad,
    minY: minY - pad,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2
  };
}

function edgePath(source: AppNode, target: AppNode) {
  const x1 = source.position.x + NODE_W;
  const y1 = source.position.y + NODE_H / 2;
  const x2 = target.position.x;
  const y2 = target.position.y + NODE_H / 2;
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function PreviewNode({
  node,
  clipId,
  shadowId,
  showMedia
}: {
  node: AppNode;
  clipId: string;
  shadowId: string;
  showMedia: boolean;
}) {
  const kind = node.data.kind;
  const palette = kindColors[kind];
  const thumb =
    showMedia && node.data.kind === "asset"
      ? node.data.thumbnailUrl ?? node.data.url
      : showMedia && node.data.kind === "result"
        ? node.data.thumbnailUrl
        : null;

  return (
    <g transform={`translate(${node.position.x}, ${node.position.y})`} filter={`url(#${shadowId})`}>
      <rect x="0" y="0" width={NODE_W} height={NODE_H} rx="14" fill={palette.fill} stroke={`${palette.accent}55`} strokeWidth="1.5" />
      <rect x="0" y="0" width={NODE_W} height="5" rx="14" fill={palette.accent} />
      {thumb ? (
        <>
          <rect x="6" y="10" width={NODE_W - 12} height={NODE_H - 16} rx="10" fill={`${palette.accent}22`} />
          <image href={thumb} x="6" y="10" width={NODE_W - 12} height={NODE_H - 16} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} opacity="0.92" />
          <rect x="6" y="10" width={NODE_W - 12} height={NODE_H - 16} rx="10" fill="none" stroke={`${palette.accent}66`} strokeWidth="1" />
        </>
      ) : (
        <>
          <rect x="14" y="22" width={NODE_W - 28} height="10" rx="5" fill={`${palette.accent}33`} />
          <rect x="14" y="40" width={(NODE_W - 28) * 0.62} height="8" rx="4" fill={`${palette.accent}22`} />
          <rect x="14" y="56" width={(NODE_W - 28) * 0.42} height="8" rx="4" fill={`${palette.accent}18`} />
          <circle cx={NODE_W - 22} cy={NODE_H - 22} r="5" fill={palette.accent} opacity="0.85" />
        </>
      )}
    </g>
  );
}

type Props = {
  nodes: AppNode[];
  edges: AppEdge[];
  className?: string;
};

export function CanvasPreview({ nodes, edges, className }: Props) {
  const uid = useId().replace(/:/g, "");
  const shadowId = `preview-shadow-${uid}`;
  const dotId = `preview-dots-${uid}`;
  const edgeGradId = `preview-edge-${uid}`;

  const layout = useMemo(() => {
    if (nodes.length === 0) return null;
    const bounds = computeBounds(nodes);
    const nodeMap = new Map(nodes.map((node) => [node.id, node]));
    const visibleEdges = edges.filter((edge) => nodeMap.has(edge.source) && nodeMap.has(edge.target));
    const mediaNodes = nodes.filter((node) => {
      if (node.data.kind === "asset") return Boolean(node.data.thumbnailUrl ?? node.data.url);
      if (node.data.kind === "result") return Boolean(node.data.thumbnailUrl);
      return false;
    });
    return { bounds, nodeMap, visibleEdges, mediaNodes };
  }, [nodes, edges]);

  if (!layout) {
    return (
      <div className={className}>
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-muted/80 via-background to-muted/40 text-sm text-muted-foreground">
          空画布
        </div>
      </div>
    );
  }

  const { bounds, nodeMap, visibleEdges, mediaNodes } = layout;

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,hsl(var(--muted)/0.55)_0%,hsl(var(--background))_72%)]">
        <svg
          viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <defs>
            <pattern id={dotId} width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="hsl(var(--foreground) / 0.06)" />
            </pattern>
            <linearGradient id={edgeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.35" />
            </linearGradient>
            <filter id={shadowId} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000" floodOpacity="0.28" />
            </filter>
            {mediaNodes.map((node) => (
              <clipPath key={node.id} id={`clip-${uid}-${node.id}`}>
                <rect x={node.position.x + 6} y={node.position.y + 10} width={NODE_W - 12} height={NODE_H - 16} rx="10" />
              </clipPath>
            ))}
          </defs>

          <rect x={bounds.minX} y={bounds.minY} width={bounds.width} height={bounds.height} fill={`url(#${dotId})`} />

          {visibleEdges.map((edge) => {
            const source = nodeMap.get(edge.source);
            const target = nodeMap.get(edge.target);
            if (!source || !target) return null;
            const d = edgePath(source, target);
            return (
              <g key={edge.id}>
                <path d={d} fill="none" stroke={`url(#${edgeGradId})`} strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
                <path d={d} fill="none" stroke="hsl(var(--primary) / 0.25)" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
              </g>
            );
          })}

          {nodes.map((node) => (
            <PreviewNode
              key={node.id}
              node={node}
              clipId={`clip-${uid}-${node.id}`}
              shadowId={shadowId}
              showMedia
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,hsl(var(--background)/0.55)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-border/40 bg-background/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
          {nodes.length} 节点 · {edges.length} 连线
        </div>
      </div>
    </div>
  );
}
