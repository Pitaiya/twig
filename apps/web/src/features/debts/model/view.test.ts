import type { Debt } from '@twig/api-client'
import { describe, expect, it } from 'vitest'

import {
  fileUrl,
  kindOf,
  placeOf,
  servicesOf,
  showDue,
  suggestsResolving,
  tasksOf,
  toCsv
} from './view'

const debt = (fields: Partial<Debt> = {}): Debt => ({
  id: 'debt-1',
  origin: 'scan',
  kind: 'code',
  service_ids: ['billing-api'],
  links: [],
  resolution_suggested: false,
  title: 'SQL by hand',
  severity: 'critical',
  status: 'open',
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
  ...fields
})

const link = (done: boolean) => ({
  provider: 'jira' as const,
  key: 'TASK-1',
  url: `https://x.atlassian.net/browse/TASK-${String(done)}`,
  type: 'subtask' as const,
  done
})

describe('the type and services of a debt', () => {
  it('reads them from the contract', () => {
    expect(kindOf(debt({ kind: 'assessment' }))).toBe('assessment')
    expect(servicesOf(debt({ service_ids: ['web', 'billing-api'] }))).toEqual([
      'web',
      'billing-api'
    ])
  })
})

describe('the tasks of a debt', () => {
  it('counts the linked items that are done', () => {
    expect(tasksOf(debt({ links: [link(true), link(false)] }))).toEqual({
      done: 1,
      total: 2,
      provider: 'jira'
    })
    expect(tasksOf(debt())).toBeNull()
  })

  it('suggests resolving when the service says so', () => {
    expect(suggestsResolving(debt({ resolution_suggested: true }))).toBe(true)
    expect(suggestsResolving(debt())).toBe(false)
  })
})

describe('where a debt is', () => {
  it('links to the file and line when the repository is known', () => {
    const located = debt({
      repo: 'pitaiya/billing-api',
      location: { file: 'src/a b.ts', line: 42 }
    })
    expect(fileUrl(located)).toBe(
      'https://github.com/pitaiya/billing-api/blob/HEAD/src/a%20b.ts#L42'
    )
    expect(fileUrl(debt({ repo: 'pitaiya/web', location: { file: 'package.json' } }))).toBe(
      'https://github.com/pitaiya/web/blob/HEAD/package.json'
    )
    expect(fileUrl(debt({ location: { file: 'a.ts' } }))).toBeNull()
    expect(placeOf(located)).toBe('src/a b.ts:42')
    expect(placeOf(debt({ location: { file: 'a.ts' } }))).toBe('a.ts')
    expect(placeOf(debt())).toBeNull()
  })
})

describe('a due date on screen', () => {
  it('hides the current year in the short form and always shows it in the numeric one', () => {
    expect(showDue('2026-11-28', 'short', 'pt-BR', '2026-12-06')).toMatch(/28 de nov/)
    expect(showDue('2027-01-05', 'short', 'pt-BR', '2026-12-06')).toMatch(/2027/)
    expect(showDue('2026-11-28', 'numeric', 'pt-BR', '2026-12-06')).toBe('28/11/2026')
  })
})

describe('the export of the table', () => {
  it('writes a header and one line per debt, quoting what needs it', () => {
    const csv = toCsv([
      debt({
        title: 'Quote "this", please',
        location: { file: 'a.ts', line: 3 },
        links: [link(true), link(false)]
      }),
      debt({ id: 'debt-2', title: '=HYPERLINK("x")', service_ids: ['web'], due_date: '2026-12-20' })
    ])
    const [header, first, second] = csv.trim().split('\n')
    expect(header).toBe('id,title,kind,severity,status,origin,services,file,due_date,tasks')
    expect(first).toBe(
      'debt-1,"Quote ""this"", please",code,critical,open,scan,billing-api,a.ts:3,,1/2'
    )
    expect(second).toBe(`debt-2,"'=HYPERLINK(""x"")",code,critical,open,scan,web,,2026-12-20,`)
  })
})
