const external = new Set(['http:', 'https:', 'mailto:'])

/**
 * Whether a link may be handed to the operating system. Documents come from any
 * repository, so anything that could run or read a local resource is refused.
 */
export function isExternalLink(url: string): boolean {
  try {
    return external.has(new URL(url).protocol)
  } catch {
    return false
  }
}
