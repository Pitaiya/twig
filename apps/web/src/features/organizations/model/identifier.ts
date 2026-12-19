/** The identifier of an organization: lowercase words joined by hyphens, starting with a letter. */
export const organizationIdPattern = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/** An identifier suggested from a name, as "Pitaiya Labs" → "pitaiya-labs". */
export function suggestIdentifier(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^[^a-z]+/, '')
    .replace(/-+$/, '')
    .slice(0, 63)
    .replace(/-+$/, '')
}
