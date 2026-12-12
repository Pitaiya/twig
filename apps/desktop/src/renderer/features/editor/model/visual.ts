import { sameMeaning, type Block, type Body } from '@twig/knowledge'

import { fromEditorMarkdown, toEditorMarkdown, unixLines } from './editor-markdown'

function reads(original: Block, loaded: Block | undefined): boolean {
  if (!loaded) return false
  return original.kind === 'markdown' && loaded.kind === 'markdown'
    ? sameMeaning(original.source, loaded.source)
    : loaded.source === unixLines(original.source)
}

/** Whether the editor holds the same blocks as the document, saying the same. */
export function opensFaithfully(original: Body, loaded: Body): boolean {
  return (
    original.blocks.length === loaded.blocks.length &&
    original.blocks.every((block, index) => reads(block, loaded.blocks[index]))
  )
}

/**
 * Decides what to load into the visual editor. `rewrite` is the editor reading
 * a text and writing it back. A block it would damage goes in as source. Null
 * means this document can only be edited as text.
 */
export function planVisual(original: Body, rewrite: (markdown: string) => string): string | null {
  const asSource = new Set<number>()
  original.blocks.forEach((block, index) => {
    if (block.kind !== 'markdown') return
    const written = fromEditorMarkdown(rewrite(block.source))
    if (!opensFaithfully({ lead: '', blocks: [block] }, written)) asSource.add(index)
  })
  const markdown = toEditorMarkdown(original, asSource)
  return opensFaithfully(original, fromEditorMarkdown(rewrite(markdown))) ? markdown : null
}
