import ELK from 'elkjs/lib/elk.bundled.js'

import type { View } from './view'

export const nodeSize = { width: 208, height: 60 }

export type Positions = Map<string, { x: number; y: number }>

const options = {
  'elk.algorithm': 'layered',
  'elk.direction': 'DOWN',
  'elk.spacing.nodeNode': '40',
  'elk.layered.spacing.nodeNodeBetweenLayers': '80'
}

/** Where each node goes, so that relations read from top to bottom. */
export async function layout(view: View): Promise<Positions> {
  const placed = await new ELK().layout({
    id: 'root',
    layoutOptions: options,
    children: view.nodes.map((node) => ({ id: node.id, ...nodeSize })),
    edges: view.edges.map((edge, index) => ({
      id: `edge-${index}`,
      sources: [edge.source],
      targets: [edge.target]
    }))
  })
  return new Map(
    (placed.children ?? []).map((node) => [node.id, { x: node.x ?? 0, y: node.y ?? 0 }])
  )
}
