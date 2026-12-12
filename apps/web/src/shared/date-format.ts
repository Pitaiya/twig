// How due dates show, as the person chose in the settings. Kept in this browser
// until the account keeps it (docs/interface.md › Checklist).

export const dateFormats = ['short', 'numeric'] as const
export type DateFormat = (typeof dateFormats)[number]

const key = (email: string) => `twig:dateFormat:${email.toLowerCase()}`

/** How due dates show in the debts table. */
export function readDateFormat(email: string): DateFormat {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key(email)) ?? 'null')
    return dateFormats.includes(stored as DateFormat) ? (stored as DateFormat) : 'short'
  } catch {
    return 'short'
  }
}

export function writeDateFormat(email: string, format: DateFormat) {
  localStorage.setItem(key(email), JSON.stringify(format))
}
