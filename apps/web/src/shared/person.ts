/** A name to show for someone the session only knows by e-mail. */
export function nameOf(email: string) {
  const local = email.split('@')[0] ?? email
  const words = local.split(/[._-]+/).filter(Boolean)
  return words.map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ') || email
}

// Each language is written in itself, so it can be found from any other.
export const languageNames: Record<string, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English'
}
