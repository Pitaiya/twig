import { describe, expect, it } from 'vitest'

import { catalogSearch, integrationsSearch } from './search'

describe('the return from GitHub in the address', () => {
  it('keeps a known result and drops the rest', () => {
    expect(integrationsSearch.parse({ github: 'connected' })).toEqual({ github: 'connected' })
    expect(integrationsSearch.parse({ github: 'refused' })).toEqual({ github: 'refused' })
    expect(integrationsSearch.parse({ github: 'hacked' })).toEqual({})
  })
})

describe('the catalog in the address', () => {
  it('keeps a known category and a short search', () => {
    expect(catalogSearch.parse({ category: 'kanban', q: 'ji' })).toEqual({
      category: 'kanban',
      q: 'ji'
    })
    expect(catalogSearch.parse({ category: 'games', q: 'x'.repeat(81) })).toEqual({})
  })
})
