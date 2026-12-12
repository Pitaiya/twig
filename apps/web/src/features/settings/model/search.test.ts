import { describe, expect, it } from 'vitest'

import { settingsSearch } from './search'

describe('the tab of the settings in the address', () => {
  it('keeps a known tab and drops the rest', () => {
    expect(settingsSearch.parse({ tab: 'privacy' })).toEqual({ tab: 'privacy' })
    expect(settingsSearch.parse({ tab: 'billing' })).toEqual({})
  })
})
