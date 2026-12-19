import type { KanbanLink } from '@twig/api-client'

/**
 * Reads a pasted link of a kanban item: Jira (`…/browse/TASK-42`), Linear
 * (`linear.app/<team>/issue/ENG-7/…`) or a GitHub issue. Null when it is none
 * of those.
 */
export function parseKanbanLink(text: string, type: KanbanLink['type']): KanbanLink | null {
  let url: URL
  try {
    url = new URL(text.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const path = url.pathname
  const jira = /\/browse\/([A-Z][A-Z0-9]+-\d+)/.exec(path)
  if (jira) return { provider: 'jira', key: jira[1]!, url: url.href, type, done: false }
  const linear = /^\/[^/]+\/issue\/([A-Z][A-Z0-9]*-\d+)/.exec(path)
  if (url.hostname === 'linear.app' && linear) {
    return { provider: 'linear', key: linear[1]!, url: url.href, type, done: false }
  }
  const github = /^\/([^/]+)\/([^/]+)\/issues\/(\d+)/.exec(path)
  if (url.hostname === 'github.com' && github) {
    return {
      provider: 'github',
      key: `${github[1]}/${github[2]}#${github[3]}`,
      url: url.href,
      type,
      done: false
    }
  }
  return null
}
