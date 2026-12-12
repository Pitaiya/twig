import type { Debt, DebtChange, DebtStatus, NewDebt, Severity } from '@twig/api-client'
import { z } from 'zod'

import { kinds, type Kind } from './view'

// The patterns and limits of the contract of ms-debt-manager.
export const serviceIdPattern = /^[a-z][a-z0-9-]*$/
export const severities = ['low', 'medium', 'high', 'critical'] as const satisfies Severity[]
export const statuses = ['open', 'accepted', 'resolved'] as const satisfies DebtStatus[]

const serviceList = /^\s*([a-z][a-z0-9-]*([\s,]+[a-z][a-z0-9-]*)*)?[\s,]*$/

/** The services typed in one field, without repeats. */
export function servicesIn(text: string): string[] {
  return [...new Set(text.split(/[\s,]+/).filter(Boolean))]
}

/**
 * What the form of a manual debt holds. Every field is text, as the inputs
 * give it. The type comes first and starts empty. A debt in the code has
 * exactly one service; one of product may have none; an assessment has at
 * least one.
 */
export const debtForm = z
  .object({
    kind: z.union([z.enum(kinds), z.literal('')]).refine((kind) => Boolean(kind)),
    services: z.string().regex(serviceList),
    title: z.string().trim().min(1).max(200),
    severity: z.enum(severities),
    status: z.enum(statuses),
    category: z.string().trim().max(100),
    description: z.string().max(10000),
    file: z.string().trim(),
    line: z
      .string()
      .trim()
      .regex(/^([1-9][0-9]*)?$/),
    due_date: z.union([z.literal(''), z.iso.date()])
  })
  .refine((form) => !form.line || form.file, { path: ['line'] })
  .refine(
    (form) => {
      const count = servicesIn(form.services).length
      if (form.kind === 'code') return count === 1
      if (form.kind === 'assessment') return count >= 1
      return true
    },
    { path: ['services'] }
  )
export type DebtForm = z.infer<typeof debtForm>

export const emptyDebtForm: DebtForm = {
  kind: '',
  services: '',
  title: '',
  severity: 'medium',
  status: 'open',
  category: '',
  description: '',
  file: '',
  line: '',
  due_date: ''
}

/** The form filled with a debt, to change it. */
export function formOf(debt: Debt): DebtForm {
  return {
    kind: debt.kind,
    services: debt.service_ids.join(', '),
    title: debt.title,
    severity: debt.severity,
    status: debt.status,
    category: debt.category ?? '',
    description: debt.description ?? '',
    file: debt.location?.file ?? '',
    line: debt.location?.line?.toString() ?? '',
    due_date: debt.due_date ?? ''
  }
}

function locationOf(form: DebtForm): NewDebt['location'] {
  if (form.kind !== 'code' || !form.file) return undefined
  return form.line ? { file: form.file, line: Number(form.line) } : { file: form.file }
}

/** The body that creates a manual debt, from a valid form. Empty fields are left out. */
export function toNewDebt(form: DebtForm): NewDebt {
  const location = locationOf(form)
  return {
    kind: form.kind as Kind,
    service_ids: servicesIn(form.services),
    title: form.title.trim(),
    severity: form.severity,
    ...(form.description.trim() && { description: form.description }),
    ...(form.category.trim() && { category: form.category.trim() }),
    ...(location && { location }),
    ...(form.due_date && { due_date: form.due_date })
  }
}

/**
 * Only what the form changed in a manual debt, or null when nothing did. The
 * contract has no way to clear the location or the category, so emptying them
 * keeps the old values (a debt that stops being code loses its location).
 */
export function toChange(debt: Debt, form: DebtForm): DebtChange | null {
  const before = formOf(debt)
  const change: DebtChange = {}
  if (form.kind !== before.kind) change.kind = form.kind as Kind
  const services = servicesIn(form.services)
  if (services.join() !== debt.service_ids.join()) change.service_ids = services
  if (form.title !== before.title) change.title = form.title
  if (form.severity !== before.severity) change.severity = form.severity
  if (form.status !== before.status) change.status = form.status
  if (form.description !== before.description) change.description = form.description
  if (form.category && form.category !== before.category) change.category = form.category
  const location = locationOf(form)
  if (location && (form.file !== before.file || form.line !== before.line)) {
    change.location = location
  }
  if (form.due_date !== before.due_date) change.due_date = form.due_date || null
  return Object.keys(change).length > 0 ? change : null
}

/** A debt from the scan only takes a status and a due date from a person. */
export const isManual = (debt: Debt) => debt.origin === 'manual'

/** Where the status of a debt from the scan can go: resolved belongs to the scan. */
export function scanStatusChange(debt: Debt): DebtStatus | null {
  if (debt.status === 'open') return 'accepted'
  if (debt.status === 'accepted') return 'open'
  return null
}

/** `today` is a date as YYYY-MM-DD, in the time zone of the person. */
export const isOverdue = (debt: Debt, today: string) =>
  debt.status === 'open' && debt.due_date !== undefined && debt.due_date < today

/** The local date as YYYY-MM-DD. */
export function localDate(now: Date): string {
  const pad = (value: number) => value.toString().padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
