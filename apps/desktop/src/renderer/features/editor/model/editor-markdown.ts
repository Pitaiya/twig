import { parseMarkdown, segmentBody, type Block, type BlockKind, type Body } from '@twig/knowledge'

/** Code block languages that stand for text shown as source. */
export const rawLanguage = 'pitaiya-raw'
export const managedLanguage = 'pitaiya-managed'

const kinds: Record<string, BlockKind> = { [rawLanguage]: 'raw', [managedLanguage]: 'managed' }

export const unixLines = (text: string) => text.replace(/\r\n/g, '\n')

function fenced(language: string, text: string): string {
  const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map((found) => found[0].length))
  const fence = '`'.repeat(longest + 1)
  return `${fence}${language}\n${text}\n${fence}`
}

/**
 * The Markdown handed to the visual editor. Blocks it cannot edit, and the
 * ones listed in `asSource`, go in as code blocks holding their source.
 */
export function toEditorMarkdown(body: Body, asSource: ReadonlySet<number> = new Set()): string {
  return body.blocks
    .map((block, index) => {
      const source = unixLines(block.source)
      if (block.kind === 'managed') return fenced(managedLanguage, source)
      if (block.kind === 'raw' || asSource.has(index)) return fenced(rawLanguage, source)
      return source
    })
    .join('\n\n')
}

function restore(block: Block): Block {
  const [node] = parseMarkdown(block.source).children
  if (node?.type !== 'code') return block
  const kind = kinds[node.lang ?? '']
  return kind ? { ...block, kind, source: node.value } : block
}

/** The blocks of what the visual editor wrote, with source blocks restored. */
export function fromEditorMarkdown(markdown: string): Body {
  const body = segmentBody(markdown)
  return { lead: body.lead, blocks: body.blocks.map(restore) }
}
