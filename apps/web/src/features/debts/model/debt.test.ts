import type { Debt } from '@twig/api-client'
import { describe, expect, it } from 'vitest'

import {
  debtForm,
  emptyDebtForm,
  formOf,
  isManual,
  isOverdue,
  localDate,
  scanStatusChange,
  servicesIn,
  toChange,
  toNewDebt,
  type DebtForm
} from './debt'

const manual: Debt = {
  id: 'debt-1',
  origin: 'manual',
  kind: 'code',
  service_ids: ['checkout'],
  links: [],
  resolution_suggested: false,
  title: 'Retry without backoff',
  description: 'Calls the bank in a loop.',
  severity: 'high',
  status: 'open',
  category: 'resilience',
  location: { file: 'src/bank.ts', line: 12 },
  due_date: '2026-12-20',
  created_by: 'ana@pitaiya.dev',
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z'
}

const scanned: Debt = {
  id: 'debt-2',
  origin: 'scan',
  kind: 'code',
  service_ids: ['checkout'],
  links: [],
  resolution_suggested: false,
  title: 'TODO past its date',
  severity: 'medium',
  status: 'open',
  check: 'overdue-debt',
  fingerprint: 'abc',
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z'
}

const code = { ...emptyDebtForm, kind: 'code' as const, services: 'checkout', title: 'Fix it' }

describe('the debt form', () => {
  it('accepts a minimal debt and refuses what the contract refuses', () => {
    expect(debtForm.safeParse(code).success).toBe(true)
    expect(debtForm.safeParse({ ...code, services: 'Checkout' }).success).toBe(false)
    expect(debtForm.safeParse({ ...code, title: '  ' }).success).toBe(false)
    expect(debtForm.safeParse({ ...code, line: '0' }).success).toBe(false)
    expect(debtForm.safeParse({ ...code, due_date: '20/12/2026' }).success).toBe(false)
  })

  it('wants the type first', () => {
    const result = debtForm.safeParse({ ...code, kind: '' })
    expect(result.error?.issues.map((issue) => issue.path[0])).toContain('kind')
  })

  it('wants a file before a line', () => {
    const form = { ...code, line: '3' }
    const result = debtForm.safeParse(form)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['line'])
    expect(debtForm.safeParse({ ...form, file: 'a.ts' }).success).toBe(true)
  })

  it('fills from a debt and from one without the optional fields', () => {
    expect(formOf(manual)).toEqual({
      kind: 'code',
      services: 'checkout',
      title: 'Retry without backoff',
      severity: 'high',
      status: 'open',
      category: 'resilience',
      description: 'Calls the bank in a loop.',
      file: 'src/bank.ts',
      line: '12',
      due_date: '2026-12-20'
    })
    expect(formOf(scanned)).toMatchObject({ category: '', file: '', line: '', due_date: '' })
  })
})

describe('the services of each type', () => {
  it('wants exactly one for code, any for product and one or more for an assessment', () => {
    const issue = (form: DebtForm) => debtForm.safeParse(form).error?.issues[0]?.path
    expect(issue({ ...code, services: '' })).toEqual(['services'])
    expect(issue({ ...code, services: 'a, b' })).toEqual(['services'])
    expect(debtForm.safeParse({ ...code, kind: 'product', services: '' }).success).toBe(true)
    expect(issue({ ...code, kind: 'assessment', services: '' })).toEqual(['services'])
    expect(servicesIn(' web, auth  web,billing-api ')).toEqual(['web', 'auth', 'billing-api'])
  })
})

describe('creating a debt', () => {
  it('leaves the empty fields out', () => {
    expect(toNewDebt({ ...code, description: '  ' })).toEqual({
      kind: 'code',
      service_ids: ['checkout'],
      title: 'Fix it',
      severity: 'medium'
    })
  })

  it('sends every field that was filled', () => {
    expect(toNewDebt(formOf(manual))).toEqual({
      kind: 'code',
      service_ids: ['checkout'],
      title: 'Retry without backoff',
      severity: 'high',
      description: 'Calls the bank in a loop.',
      category: 'resilience',
      location: { file: 'src/bank.ts', line: 12 },
      due_date: '2026-12-20'
    })
    expect(toNewDebt({ ...formOf(manual), line: '' }).location).toEqual({ file: 'src/bank.ts' })
  })

  it('drops the file of what is not code', () => {
    const form = { ...code, kind: 'assessment' as const, services: 'auth, web', file: 'a.ts' }
    expect(toNewDebt(form)).toEqual({
      kind: 'assessment',
      service_ids: ['auth', 'web'],
      title: 'Fix it',
      severity: 'medium'
    })
  })
})

describe('changing a manual debt', () => {
  it('sends the type and the services when they change', () => {
    const form = { ...formOf(manual), kind: 'assessment' as const, services: 'checkout, web' }
    expect(toChange(manual, form)).toEqual({ kind: 'assessment', service_ids: ['checkout', 'web'] })
    expect(toChange(manual, { ...formOf(manual), kind: 'product' as const })).toEqual({
      kind: 'product'
    })
  })

  it('sends nothing when nothing changed', () => {
    expect(toChange(manual, formOf(manual))).toBeNull()
  })

  it('sends only what changed, and null to clear the due date', () => {
    const form = { ...formOf(manual), title: 'Retry with backoff', status: 'resolved' as const }
    expect(toChange(manual, { ...form, due_date: '' })).toEqual({
      title: 'Retry with backoff',
      status: 'resolved',
      due_date: null
    })
  })

  it('sends the other fields when they change', () => {
    const form = {
      ...formOf(manual),
      severity: 'low' as const,
      description: '',
      category: 'performance',
      line: '30',
      due_date: '2027-01-10'
    }
    expect(toChange(manual, form)).toEqual({
      severity: 'low',
      description: '',
      category: 'performance',
      location: { file: 'src/bank.ts', line: 30 },
      due_date: '2027-01-10'
    })
  })

  it('keeps the location and the category when they are emptied', () => {
    expect(toChange(manual, { ...formOf(manual), file: '', line: '', category: '' })).toBeNull()
  })
})

describe('the rules of a debt', () => {
  it('tells a manual debt from one of the scan', () => {
    expect(isManual(manual)).toBe(true)
    expect(isManual(scanned)).toBe(false)
  })

  it('lets a person accept or reopen a debt of the scan, but not resolve it', () => {
    expect(scanStatusChange(scanned)).toBe('accepted')
    expect(scanStatusChange({ ...scanned, status: 'accepted' })).toBe('open')
    expect(scanStatusChange({ ...scanned, status: 'resolved' })).toBeNull()
  })

  it('counts as overdue only an open debt past its date', () => {
    expect(isOverdue(manual, '2026-12-21')).toBe(true)
    expect(isOverdue(manual, '2026-12-20')).toBe(false)
    expect(isOverdue({ ...manual, status: 'accepted' }, '2026-12-21')).toBe(false)
    expect(isOverdue(scanned, '2030-01-01')).toBe(false)
  })

  it('writes the local date', () => {
    expect(localDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })
})
