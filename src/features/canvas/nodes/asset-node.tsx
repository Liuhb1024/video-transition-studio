import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Eye, ImageIcon, Repeat2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useImagePreview } from "@/components/image-preview-provider";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import type { AssetNodeData } from "../types";

function AssetNodeComponent({ id, data, selected }: NodeProps) {
  const asset = data as AssetNodeData;
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const { openPreview } = useImagePreview();
  const previewSrc = asset.url ?? asset.thumbnailUrl;
  const isFirst = asset.role === "first_frame";
  const accent = isFirst ? "#34d399" : "#f472b6";
  const iconClass = isFirst ? "text-emerald-400" : "text-pink-400";

  return (
    <BaseNode selected={selected} nodeType="asset" accent={accent}>
      <NodeHeader
        icon={<ImageIcon className={cn("h-4 w-4", iconClass)} />}
        title={asset.name}
        subtitle={isFirst ? "首帧 · 拖线到生成节点" : "尾帧 · 拖线到生成节点"}
      />
      <div className="space-y-2 p-3">
        <div className="relative">
          <div
            className="aspect-video w-full cursor-zoom-in rounded-md bg-muted bg-cover bg-center"
            style={{ backgroundImage: asset.thumbnailUrl ? `url(${asset.thumbnailUrl})` : undefined }}
            onDoubleClick={() => previewSrc && openPreview({ src: previewSrc, title: asset.name })}
          />
          {previewSrc ? (
            <button
              type="button"
              onClick={() => openPreview({ src: previewSrc, title: asset.name })}
              className="absolute bottom-1.5 right-1.5 rounded bg-black/60 p-1 text-white"
              aria-label="预览图片"
            >
              <Eye className="h-3 w-3" />
            </button>
          ) : null}
          <span
            className={cn(
              "absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white shadow",
              isFirst ? "bg-emerald-500" : "bg-pink-500"
            )}
          >
            {isFirst ? "首帧" : "尾帧"}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => updateNodeData(id, { role: isFirst ? "last_frame" : "first_frame" })}
            className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            <Repeat2 className="h-3 w-3" /> 切换为{isFirst ? "尾帧" : "首帧"}
          </button>
          <button
            type="button"
            onClick={() => removeNode(id)}
            className="rounded-md border border-border/60 px-2 text-muted-foreground hover:text-destructive"
            aria-label="删除节点"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-background"
        style={{ backgroundColor: accent }}
      />
    </BaseNode>
  );
}

export const AssetNode = memo(AssetNodeComponent);
