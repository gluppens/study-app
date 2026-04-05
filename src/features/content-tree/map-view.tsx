'use client';

import { useMemo } from 'react';
import ReactFlow, { Background, Controls, Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { ContentNode } from '@/lib/domain/types';

export function MapView({ nodes }: { nodes: ContentNode[] }) {
  const flow = useMemo(() => {
    const mapNodes: Node[] = nodes.map((node, i) => ({
      id: node.id,
      data: { label: `${node.node_type}${node.title ? `: ${node.title}` : ''}` },
      position: { x: node.depth * 180, y: i * 70 },
      draggable: false,
      selectable: true
    }));

    const mapEdges: Edge[] = nodes
      .filter((n) => n.parent_id)
      .map((n) => ({ id: `${n.parent_id}-${n.id}`, source: n.parent_id!, target: n.id }));

    return { mapNodes, mapEdges };
  }, [nodes]);

  return (
    <div className="h-[420px] w-full rounded border border-slate-200 bg-white">
      <ReactFlow nodes={flow.mapNodes} edges={flow.mapEdges} fitView nodesDraggable={false} nodesConnectable={false}>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
