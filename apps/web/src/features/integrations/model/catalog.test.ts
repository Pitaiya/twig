import { describe, expect, it } from 'vitest'

import { arrange, catalog, findIntegration } from './catalog'

const ids = (entries: Array<{ id: string }>) => entries.map((entry) => entry.id)

describe('the catalog of integrations', () => {
  it('puts the connected ones apart and the coming ones last', () => {
    const { connected, rest } = arrange(catalog, {}, new Set(['github']))
    expect(ids(connected)).toEqual(['github'])
    expect(ids(rest).slice(0, 2)).toEqual(['jira', 'linear'])
    expect(rest.at(-1)?.availability).toBe('soon')
  })

  it('filters by category and by name, ignoring case and spaces', () => {
    expect(ids(arrange(catalog, { category: 'kanban' }, new Set()).rest)).toEqual([
      'jira',
      'linear',
      'trello'
    ])
    expect(ids(arrange(catalog, { q: '  GIT ' }, new Set()).rest)).toEqual(['github', 'gitlab'])
    const none = arrange(catalog, { category: 'chat', q: 'jira' }, new Set())
    expect(none.connected.length + none.rest.length).toBe(0)
  })

  it('finds an integration by its id', () => {
    expect(findIntegration('linear')?.name).toBe('Linear')
    expect(findIntegration('nope')).toBeUndefined()
  })
})
