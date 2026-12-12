// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { readDateFormat, writeDateFormat } from './date-format'

beforeEach(() => localStorage.clear())

describe('the format of due dates', () => {
  it('is short until the person picks another', () => {
    expect(readDateFormat('ana@pitaiya.dev')).toBe('short')
    writeDateFormat('Ana@pitaiya.dev', 'numeric')
    expect(readDateFormat('ana@pitaiya.dev')).toBe('numeric')
    localStorage.setItem('twig:dateFormat:ana@pitaiya.dev', '"weird"')
    expect(readDateFormat('ana@pitaiya.dev')).toBe('short')
    localStorage.setItem('twig:dateFormat:ana@pitaiya.dev', 'not json')
    expect(readDateFormat('ana@pitaiya.dev')).toBe('short')
  })
})
