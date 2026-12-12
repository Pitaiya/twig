import type { RootContent } from 'mdast'

import { descendants, parseMarkdown } from './markdown'

/**
 * `markdown` can be edited visually. `raw` is Markdown the editor cannot show
 * faithfully, kept as source. `managed` belongs to Pitaiya and is locked.
 */
export type BlockKind = 'markdown' | 'raw' | 'managed'

export interface Block {
  kind: BlockKind
  /** The block exactly as written, without the line breaks that follow it. */
  source: string
  /** Everything between this block and the next one. */
  gap: string
}

export interface Body {
  /** What comes before the first block. */
  lead: string
  blocks: Block[]
}

const rawNodes = new Set(['html', 'definition', 'footnoteDefinition'])
// These only mean something next to a definition somewhere else in the file.
const references = new Set(['linkReference', 'imageReference', 'footnoteReference'])
const marker = /<!--\s*pitaiya:(begin|end)\s+[^\s>]+\s*-->/g

function markers(node: RootContent): string[] {
  return descendants(node).flatMap((child) =>
    child.type === 'html'
      ? [...child.value.matchAll(marker)].map((found) => found[1] as string)
      : []
  )
}

function kindOf(node: RootContent): BlockKind {
  if (rawNodes.has(node.type)) return 'raw'
  return descendants(node).some((child) => references.has(child.type)) ? 'raw' : 'markdown'
}

interface Span {
  kind: BlockKind
  start: number
  end: number
}

/** The top level blocks, with each managed region joined into one. */
function spans(body: string): Span[] {
  const found: Span[] = []
  let region: Span | undefined
  let depth = 0
  for (const node of parseMarkdown(body).children) {
    const first = node.position?.start.offset ?? 0
    const start = first === 0 ? 0 : body.lastIndexOf('\n', first - 1) + 1
    const end = node.position?.end.offset ?? body.length
    const marks = markers(node)

    if (!region && marks.length === 0) {
      found.push({ kind: kindOf(node), start, end })
      continue
    }
    if (!region) {
      region = { kind: 'managed', start, end }
      found.push(region)
    }
    region.end = end
    for (const mark of marks) depth = Math.max(0, depth + (mark === 'begin' ? 1 : -1))
    if (depth === 0) region = undefined
  }
  return found
}

const trailingBlankLines = /(\r?\n[ \t]*)+$/

/** Cuts a text into blocks that join back into exactly the same text. */
export function segmentBody(body: string): Body {
  const cut = spans(body).map(({ kind, start, end }) => ({
    kind,
    start,
    source: body.slice(start, end).replace(trailingBlankLines, '')
  }))
  return {
    lead: body.slice(0, cut[0]?.start ?? body.length),
    blocks: cut.map(({ kind, start, source }, index) => ({
      kind,
      source,
      gap: body.slice(start + source.length, cut[index + 1]?.start ?? body.length)
    }))
  }
}

export function joinBody({ lead, blocks }: Body): string {
  return lead + blocks.map((block) => block.source + block.gap).join('')
}

export function lineEnding(text: string): '\n' | '\r\n' {
  const first = text.indexOf('\n')
  return first > 0 && text[first - 1] === '\r' ? '\r\n' : '\n'
}

const meaning = (text: string) =>
  JSON.stringify(parseMarkdown(text.replace(/\r\n/g, '\n')), (key, value: unknown) =>
    key === 'position' || value === null ? undefined : value
  )

/** Whether two spellings of Markdown say the same thing. */
export function sameMeaning(a: string, b: string): boolean {
  return meaning(a) === meaning(b)
}

/** Whether the blocks that belong to Pitaiya are untouched. */
export function sameManagedBlocks(before: string, after: string): boolean {
  const managed = (body: string) =>
    JSON.stringify(
      segmentBody(body)
        .blocks.filter((block) => block.kind === 'managed')
        .map((block) => block.source)
    )
  return managed(before) === managed(after)
}
