import '@xyflow/react/dist/style.css'
import './graph.css'

import { useQuery } from '@tanstack/react-query'
import { useTranslation } from '@twig/i18n'
import { cn } from '@twig/ui'
import {
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Node,
  type NodeProps
} from '@xyflow/react'

import { layout, nodeSize } from '../model/layout'
import { joinEdges, type View, type ViewNode } from '../model/view'
import { CriticalityBadge } from './criticality-badge'

type Card = Node<{ node: ViewNode }, 'card'>

function NodeCard({ data: { node } }: NodeProps<Card>) {
  return (
    <div
      className={cn(
        'frame flex cursor-pointer flex-col justify-center gap-1 overflow-hidden rounded-box bg-card px-3 shadow-raised',
        node.kind === 'document' && 'bg-muted',
        node.selected && 'border-ring bg-accent',
        !node.present && 'border-dashed opacity-60',
        node.dimmed && 'opacity-35'
      )}
      style={nodeSize}
    >
      <Handle type="target" position={Position.Top} />
      <span className="truncate text-sm font-medium">{node.label}</span>
      {node.kind === 'service' && (
        <CriticalityBadge level={node.criticality} present={node.present} />
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

const nodeTypes = { card: NodeCard }

export interface GraphCanvasProps {
  view: View
  onSelectService: (id: string) => void
  onOpenDocument: (id: string) => void
}

export function GraphCanvas({ view, onSelectService, onOpenDocument }: GraphCanvasProps) {
  const { t } = useTranslation('graph')
  const signature = JSON.stringify([view.nodes.map((node) => node.id), view.edges])
  const positions = useQuery({ queryKey: ['layout', signature], queryFn: () => layout(view) })

  if (!positions.data) {
    return (
      <p role="status" className="p-4 text-sm text-muted-foreground">
        {positions.isError ? t('layoutFailed') : t('placing')}
      </p>
    )
  }

  const nodes: Card[] = view.nodes.map((node) => ({
    id: node.id,
    type: 'card',
    data: { node },
    position: positions.data.get(node.id) ?? { x: 0, y: 0 },
    ...nodeSize
  }))
  const edges = joinEdges(view.edges).map(({ source, target, relations }) => {
    const named = relations.filter((relation) => relation !== 'belongs')
    return {
      id: `${source} ${target}`,
      source,
      target,
      label: named.map((relation) => t(`relation.${relation}`)).join(' · ') || undefined,
      // A pair that depends is drawn solid, whatever else relates it.
      className: `relation-${relations.includes('depends_on') ? 'depends_on' : relations[0]}`,
      markerEnd: named.length ? { type: MarkerType.ArrowClosed } : undefined
    }
  })

  return (
    <ReactFlow
      // A new shape is framed again.
      key={signature}
      aria-label={t('title')}
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      fitView
      fitViewOptions={{ maxZoom: 1.2 }}
      minZoom={0.1}
      onNodeClick={(_event, { data: { node } }) => {
        if (node.kind === 'service') onSelectService(node.id)
        else if (node.present) onOpenDocument(node.id)
      }}
    >
      <Controls showInteractive={false} />
    </ReactFlow>
  )
}
