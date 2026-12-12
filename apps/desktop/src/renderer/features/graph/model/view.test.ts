import { buildGraph } from '@twig/knowledge'
import { describe, expect, it } from 'vitest'

import { sources } from '../../../app/fake-desktop'
import { layout } from './layout'
import { filterServices, joinEdges, visibleGraph, type Filters } from './view'

const graph = buildGraph(sources)
const all: Filters = { search: '', criticalities: [], relations: [] }

const ids = (filters: Partial<Filters> = {}, selected?: string) =>
  visibleGraph(graph, { ...all, ...filters }, selected).nodes.map((node) => node.id)
const edges = (filters: Partial<Filters> = {}, selected?: string) =>
  visibleGraph(graph, { ...all, ...filters }, selected)
    .edges.map((edge) => `${edge.source} ${edge.relation} ${edge.target}`)
    .sort()

describe('visibleGraph', () => {
  it('shows only services and their relations by default', () => {
    expect(ids()).toEqual(['db', 'pay', 'shop'])
    expect(edges()).toEqual(['pay affects shop', 'pay depends_on db'])
  })

  it('opens the documents of the selected service', () => {
    expect(ids({}, 'pay')).toEqual(['db', 'pay', 'shop', 'pay:overview', 'pay:refunds'])
    expect(edges({}, 'pay')).toEqual([
      'pay affects shop',
      'pay depends_on db',
      'pay:overview belongs pay',
      'pay:refunds affects shop',
      'pay:refunds belongs pay'
    ])
  })

  it('dims what is not next to the selected service', () => {
    const view = visibleGraph(graph, all, 'db')
    expect(view.nodes.filter((node) => node.dimmed).map((node) => node.id)).toEqual(['shop'])
    expect(view.nodes.find((node) => node.id === 'db')).toMatchObject({
      selected: true,
      present: false
    })
  })

  it('keeps only the chosen relations', () => {
    expect(edges({ relations: ['affects'] })).toEqual(['pay affects shop'])
  })

  it('keeps only the chosen criticalities, without missing services', () => {
    expect(ids({ criticalities: ['critical', 'medium'] })).toEqual(['pay', 'shop'])
    expect(edges({ criticalities: ['critical'] })).toEqual([])
  })

  it('searches names and document titles without regard to case or accents', () => {
    expect(filterServices(graph, { ...all, search: 'SHO' }).map((node) => node.id)).toEqual([
      'shop'
    ])
    expect(filterServices(graph, { ...all, search: 'visao' }).map((node) => node.id)).toEqual([
      'pay'
    ])
  })

  it('keeps the selected service even when the filters would hide it', () => {
    expect(ids({ search: 'shop' }, 'db')).toEqual(['db', 'shop'])
  })

  it('ignores a selected service that does not exist', () => {
    expect(ids({}, 'ghost')).toEqual(['db', 'pay', 'shop'])
  })
})

describe('joinEdges', () => {
  it('draws one line for the relations of the same pair, in the same direction', () => {
    expect(
      joinEdges([
        { source: 'a', target: 'b', relation: 'depends_on' },
        { source: 'a', target: 'b', relation: 'affects' },
        { source: 'b', target: 'a', relation: 'affects' }
      ])
    ).toEqual([
      { source: 'a', target: 'b', relations: ['depends_on', 'affects'] },
      { source: 'b', target: 'a', relations: ['affects'] }
    ])
  })
})

describe('layout', () => {
  it('places every node without overlap', async () => {
    const view = visibleGraph(graph, all, 'pay')
    const placed = await layout(view)
    expect([...placed.keys()].sort()).toEqual(view.nodes.map((node) => node.id).sort())
    const spots = new Set([...placed.values()].map(({ x, y }) => `${x},${y}`))
    expect(spots.size).toBe(view.nodes.length)
  })
})
