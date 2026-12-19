import { describe, expect, it } from 'vitest'

import { debtSearch, filtered, shownStatus, toQuery } from './search'

describe('the filters in the address', () => {
  it('keeps the valid ones and drops the rest', () => {
    expect(
      debtSearch.parse({ status: 'resolved', severity: 'nope', origin: 'scan', service: 'Bad!' })
    ).toEqual({ status: 'resolved', origin: 'scan' })
  })

  it('shows the open debts when no status is given', () => {
    expect(shownStatus({})).toBe('open')
    expect(toQuery({})).toEqual({ status: 'open' })
  })

  it('asks for every status when all is chosen, with the other filters', () => {
    expect(
      toQuery({ status: 'all', severity: 'critical', origin: 'manual', service: 'checkout' })
    ).toEqual({ severity: 'critical', origin: 'manual', service: 'checkout' })
  })
})

describe('the type filter', () => {
  it('goes to the API with the others', () => {
    expect(toQuery({ kind: 'product' })).toEqual({ status: 'open', kind: 'product' })
  })

  it('tells when a filter beyond the status is on', () => {
    expect(filtered({ status: 'all' })).toBe(false)
    expect(filtered({ kind: 'assessment' })).toBe(true)
  })
})
