import { describe, expect, it } from 'vitest'

import { organizationIdPattern, suggestIdentifier } from './identifier'

describe('the identifier suggested from a name', () => {
  it.each([
    ['Pitaiya Labs', 'pitaiya-labs'],
    ['Ação & Café  Ltda.', 'acao-cafe-ltda'],
    ['42 Engenharia', 'engenharia'],
    ['---', '']
  ])('turns %s into %s', (name, id) => {
    expect(suggestIdentifier(name)).toBe(id)
  })

  it('always fits the pattern of the contract, or is empty', () => {
    for (const name of ['Ü', 'a--b', 'Z9 ', `${'x'.repeat(62)} y`]) {
      const id = suggestIdentifier(name)
      expect(id === '' || organizationIdPattern.test(id)).toBe(true)
    }
  })
})
