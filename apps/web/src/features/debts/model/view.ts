import type { Debt, DebtKind } from '@twig/api-client'

// What the screens read from a debt beyond its plain fields.

export const kinds = ['code', 'product', 'assessment'] as const satisfies DebtKind[]
export type Kind = DebtKind

export interface Tasks {
  done: number
  total: number
  provider?: string
}

/** The type of a debt. */
export const kindOf = (debt: Debt): Kind => debt.kind

/** Every service a debt touches, the main one first. */
export const servicesOf = (debt: Debt): string[] => debt.service_ids

/** The progress of the items linked in the kanban, or null when none is. */
export function tasksOf(debt: Debt): Tasks | null {
  const links = debt.links
  if (links.length === 0) return null
  return {
    done: links.filter((link) => link.done).length,
    total: links.length,
    provider: links[0]?.provider
  }
}

/** Every linked item done and the debt still open: the service suggests resolving it. */
export const suggestsResolving = (debt: Debt): boolean => debt.resolution_suggested

export const repositoryUrl = (repo: string) => `https://github.com/${repo}`

/** The file of a debt on GitHub, at its line, when the repository is known. */
export function fileUrl(debt: Debt): string | null {
  const file = debt.location?.file
  if (!debt.repo || !file) return null
  const line = debt.location?.line ? `#L${debt.location.line}` : ''
  return `${repositoryUrl(debt.repo)}/blob/HEAD/${file.split('/').map(encodeURIComponent).join('/')}${line}`
}

/** Where a debt is, as `file:line`. */
export function placeOf(debt: Debt): string | null {
  const file = debt.location?.file
  if (!file) return null
  return debt.location?.line ? `${file}:${debt.location.line}` : file
}

/**
 * A due date as the person chose to see it: `short` hides the year when it is
 * the current one; `numeric` always shows it.
 */
export function showDue(
  date: string,
  format: 'short' | 'numeric',
  language: string,
  today: string
) {
  const day = new Date(`${date}T00:00:00`)
  if (format === 'numeric')
    return new Intl.DateTimeFormat(language, { dateStyle: 'short' }).format(day)
  const sameYear = date.slice(0, 4) === today.slice(0, 4)
  return new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'short',
    ...(!sameYear && { year: 'numeric' })
  }).format(day)
}

const csvCell = (value: string | number | undefined) => {
  const text = value === undefined ? '' : String(value)
  // A leading sign would run as a formula in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return /[",\n;]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** The debts as CSV, one per line, as the export of the table gives them. */
export function toCsv(debts: Debt[]): string {
  const header = [
    'id',
    'title',
    'kind',
    'severity',
    'status',
    'origin',
    'services',
    'file',
    'due_date',
    'tasks'
  ]
  const rows = debts.map((debt) => {
    const tasks = tasksOf(debt)
    return [
      debt.id,
      debt.title,
      kindOf(debt),
      debt.severity,
      debt.status,
      debt.origin,
      servicesOf(debt).join(' '),
      placeOf(debt) ?? undefined,
      debt.due_date,
      tasks ? `${tasks.done}/${tasks.total}` : undefined
    ]
      .map(csvCell)
      .join(',')
  })
  return [header.join(','), ...rows].join('\n') + '\n'
}
