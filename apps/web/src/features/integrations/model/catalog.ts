import type { Brand } from '@twig/ui'

export const categories = ['code', 'kanban', 'chat', 'observability', 'docs'] as const
export type Category = (typeof categories)[number]

/** What the Pitaiya does in a tool, one line each, named in `integrations:ability.*`. */
export type Ability = 'read' | 'comment' | 'check' | 'createTasks' | 'readTasks'

/**
 * `live` connects for real; `available` shows the way in but is not built yet
 * (a fake door); `soon` is only announced.
 */
export type Availability = 'live' | 'available' | 'soon'

export interface CatalogEntry {
  id: Brand
  name: string
  category: Category
  availability: Availability
  abilities: Ability[]
}

/** Every integration on the screen, in the order of the catalog. */
export const catalog: CatalogEntry[] = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'code',
    availability: 'live',
    abilities: ['read', 'comment', 'check']
  },
  { id: 'gitlab', name: 'GitLab', category: 'code', availability: 'soon', abilities: [] },
  { id: 'bitbucket', name: 'Bitbucket', category: 'code', availability: 'soon', abilities: [] },
  {
    id: 'jira',
    name: 'Jira',
    category: 'kanban',
    availability: 'available',
    abilities: ['createTasks', 'readTasks']
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'kanban',
    availability: 'available',
    abilities: ['createTasks', 'readTasks']
  },
  { id: 'trello', name: 'Trello', category: 'kanban', availability: 'soon', abilities: [] },
  { id: 'discord', name: 'Discord', category: 'chat', availability: 'soon', abilities: [] },
  { id: 'googlechat', name: 'Google Chat', category: 'chat', availability: 'soon', abilities: [] },
  { id: 'sentry', name: 'Sentry', category: 'observability', availability: 'soon', abilities: [] },
  {
    id: 'datadog',
    name: 'Datadog',
    category: 'observability',
    availability: 'soon',
    abilities: []
  },
  {
    id: 'pagerduty',
    name: 'PagerDuty',
    category: 'observability',
    availability: 'soon',
    abilities: []
  },
  { id: 'notion', name: 'Notion', category: 'docs', availability: 'soon', abilities: [] }
]

export const findIntegration = (id: string) => catalog.find((entry) => entry.id === id)

/**
 * What the catalog shows for a category and a search: the connected ones
 * first, then the ones that can be connected, then the ones still coming.
 */
export function arrange(
  entries: CatalogEntry[],
  { category, q }: { category?: Category; q?: string },
  connected: ReadonlySet<string>
) {
  const query = (q ?? '').trim().toLowerCase()
  const shown = entries.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!query || entry.name.toLowerCase().includes(query))
  )
  const rank = (entry: CatalogEntry) => (entry.availability === 'soon' ? 1 : 0)
  return {
    connected: shown.filter((entry) => connected.has(entry.id)),
    rest: shown.filter((entry) => !connected.has(entry.id)).sort((a, b) => rank(a) - rank(b))
  }
}
