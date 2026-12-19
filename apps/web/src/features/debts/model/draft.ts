// The draft of a new debt, kept in this browser per person and organization:
// closing the form keeps it, and it comes back the next time (docs/interface.md
// › Rodada 4, Q17).
import { emptyDebtForm, type DebtForm } from './debt'

const key = (email: string, organization: string) =>
  `twig:debt-draft:${email.toLowerCase()}:${organization}`

/** Whether a form holds anything worth keeping. */
export function hasContent(form: DebtForm): boolean {
  return Boolean(
    form.kind ||
    form.title.trim() ||
    form.description.trim() ||
    form.services.trim() ||
    form.file.trim() ||
    form.category.trim()
  )
}

/** The kept draft, or an empty form. Anything that is not text is dropped. */
export function readDraft(email: string, organization: string): DebtForm {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key(email, organization)) ?? 'null')
    if (!stored || typeof stored !== 'object') return emptyDebtForm
    const form = { ...emptyDebtForm }
    for (const field of Object.keys(emptyDebtForm) as Array<keyof DebtForm>) {
      const value = (stored as Record<string, unknown>)[field]
      if (typeof value === 'string') (form as Record<string, string>)[field] = value
    }
    return form
  } catch {
    return emptyDebtForm
  }
}

/** Keeps the draft, or forgets it when it holds nothing. */
export function writeDraft(email: string, organization: string, form: DebtForm) {
  try {
    if (hasContent(form)) localStorage.setItem(key(email, organization), JSON.stringify(form))
    else localStorage.removeItem(key(email, organization))
  } catch {
    // A full or blocked storage only loses the draft.
  }
}

export function clearDraft(email: string, organization: string) {
  localStorage.removeItem(key(email, organization))
}
