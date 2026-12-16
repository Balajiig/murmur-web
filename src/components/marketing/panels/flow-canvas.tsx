"use client";

import "@xyflow/react/dist/style.css";

import {
  Background,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";

import { cn } from "@/lib/utils";

type StepNode = Node<{ kind: string; label: string; end?: boolean }, "step">;

function Step({ data }: NodeProps<StepNode>) {
  return (
    <div
      className={cn(
        "w-44 rounded-xl border bg-card px-3 py-2.5 text-left",
        data.kind === "Condition" && "border-primary bg-accent",
      )}
    >
      {data.kind !== "Trigger" && (
        <Handle type="target" position={Position.Top} className="opacity-0" />
      )}
      <p className="text-xs text-muted-foreground">{data.kind}</p>
      <p className="text-sm leading-snug font-medium">{data.label}</p>
      {!data.end && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="opacity-0"
        />
      )}
    </div>
  );
}

const nodeTypes = { step: Step };

const nodes: StepNode[] = [
  ["trigger", 100, 0, "Trigger", "Post published"],
  ["wait", 100, 100, "Wait", "24 hours"],
  ["check", 100, 200, "Condition", "Engagement above median?"],
  ["cross", 0, 345, "Action", "Cross-post"],
  ["rewrite", 200, 345, "Action", "Rewrite and reschedule"],
].map(([id, x, y, kind, label]) => ({
  id: String(id),
  type: "step",
  position: { x: Number(x), y: Number(y) },
  data: { kind: String(kind), label: String(label), end: kind === "Action" },
}));

const line = { stroke: "var(--muted-foreground)", strokeWidth: 1.5 };
const edges: Edge[] = [
  { id: "a", source: "trigger", target: "wait", style: line },
  { id: "b", source: "wait", target: "check", style: line },
  { id: "c", source: "check", target: "cross", label: "Yes", style: line },
  { id: "d", source: "check", target: "rewrite", label: "No", style: line },
].map((edge) => ({ ...edge, type: "smoothstep" }));

/** A still picture of a flow: no dragging, zooming or focus stops. */
export default function FlowCanvas() {
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{ padding: "24px", maxZoom: 1.1 }}
      minZoom={0.3}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      elementsSelectable={false}
      panOnDrag={false}
      zoomOnScroll={false}
      zoomOnPinch={false}
      zoomOnDoubleClick={false}
      preventScrolling={false}
    >
      <Background gap={20} color="var(--border)" />
    </ReactFlow>
  );
}
