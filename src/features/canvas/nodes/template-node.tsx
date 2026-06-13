import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { LayoutTemplate, Trash2 } from "lucide-react";
import { BaseNode, NodeHeader } from "./base-node";
import { useCanvasStore } from "../store";
import { categoryLabel } from "@/lib/i18n/labels";
import type { TemplateNodeData } from "../types";

function TemplateNodeComponent({ id, data, selected }: NodeProps) {
  const template = data as TemplateNodeData;
  const removeNode = useCanvasStore((state) => state.removeNode);

  return (
    <BaseNode selected={selected} nodeType="template" accent="#a78bfa">
      <NodeHeader
        icon={<LayoutTemplate className="h-4 w-4 text-violet-400" />}
        title={template.name}
        subtitle={categoryLabel(template.category)}
      />
      <div className="space-y-2 p-3">
        <pre className="max-h-24 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-2 font-mono text-[10px] leading-4 text-muted-foreground">
          {template.promptTemplate}
        </pre>
        <button
          type="button"
          onClick={() => removeNode(id)}
          className="flex w-full items-center justify-center gap-1 rounded-md border border-border/60 py-1 text-[11px] text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-3 w-3" /> 删除
        </button>
      </div>
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-2 !border-background !bg-violet-400" style={{ backgroundColor: "#a78bfa" }} />
      <Handle id="template-out" type="source" position={Position.Right} className="!h-3 !w-3 !border-2 !border-background !bg-violet-400" style={{ backgroundColor: "#a78bfa" }} />
    </BaseNode>
  );
}

export const TemplateNode = memo(TemplateNodeComponent);
