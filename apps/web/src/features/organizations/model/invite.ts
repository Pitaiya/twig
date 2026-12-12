// What the invitation forms read from what the person types or pastes.

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Splits pasted or typed text into e-mails: commas, semicolons, spaces and lines separate them. */
export function splitEmails(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
}

/** Adds e-mails to a list, without repeats. */
export function addEmails(list: string[], text: string): string[] {
  return [...new Set([...list, ...splitEmails(text)])]
}

export type EmailProblem = 'invalid' | 'member'

/** Why an e-mail cannot be invited, or null when it can. */
export function emailProblem(email: string, members: string[]): EmailProblem | null {
  if (!emailPattern.test(email)) return 'invalid'
  if (members.some((member) => member.toLowerCase() === email)) return 'member'
  return null
}

/**
 * The token of an invitation from what was pasted: the token itself, or a link
 * that carries it as `invitation=`.
 */
export function invitationToken(text: string): string {
  const trimmed = text.trim()
  try {
    const url = new URL(trimmed)
    return url.searchParams.get('invitation')?.trim() ?? ''
  } catch {
    return /\s/.test(trimmed) ? '' : trimmed
  }
}
