import { joinBody, lineEnding, sameMeaning, segmentBody, type Body } from '@twig/knowledge'

import { common } from './common'

export interface Merge {
  /** The text to write below the frontmatter. */
  body: string
  /** False when the text may not read back as the editor shows it. */
  exact: boolean
}

interface Origin {
  /** The block of the original this one is, or replaced. */
  index: number
  unchanged: boolean
}

function origins(before: string[], after: string[]): (Origin | undefined)[] {
  const found = new Array<Origin | undefined>(after.length)
  let i = 0
  let j = 0
  for (const [nextI, nextJ] of [...common(before, after), [before.length, after.length] as const]) {
    // Between two shared blocks, the nth new one replaced the nth old one.
    for (let n = 0; i + n < nextI && j + n < nextJ; n++) {
      found[j + n] = { index: i + n, unchanged: false }
    }
    if (nextJ < after.length) found[nextJ] = { index: nextI, unchanged: true }
    i = nextI + 1
    j = nextJ + 1
  }
  return found
}

const blankLine = /\n[ \t]*\r?\n/

/**
 * The document after an edit: blocks the person did not touch keep their
 * original bytes. `baseline` is what the editor wrote right after loading, and
 * must have the same blocks as `original`; `current` is what it writes now.
 */
export function merge(original: Body, baseline: Body, current: Body): Merge {
  const before = baseline.blocks.map((block) => block.source)
  const after = current.blocks.map((block) => block.source)
  const text = joinBody(original)
  if (JSON.stringify(before) === JSON.stringify(after)) return { body: text, exact: true }

  const eol = lineEnding(text)
  const found = origins(before, after)
  const sources = current.blocks.map((block, j) => {
    const origin = found[j]
    return origin?.unchanged
      ? (original.blocks[origin.index]?.source ?? block.source)
      : block.source.replace(/\n/g, eol)
  })
  const ending = original.blocks.at(-1)?.gap ?? ''

  const gap = (j: number, careful: boolean): string => {
    if (j === sources.length - 1) return ending
    const here = found[j]
    const next = found[j + 1]
    const kept = here ? original.blocks[here.index]?.gap : undefined
    const stillNeighbours = here && next?.index === here.index + 1
    const bothUnchanged = here?.unchanged && next?.unchanged
    if (kept !== undefined && stillNeighbours && (bothUnchanged || !careful)) return kept
    return kept !== undefined && blankLine.test(kept) ? kept : eol + eol
  }

  const write = (careful: boolean): Merge => {
    const body = joinBody({
      lead: original.lead,
      blocks: current.blocks.map((block, j) => ({
        kind: block.kind,
        source: sources[j] as string,
        gap: gap(j, careful)
      }))
    })
    const written = segmentBody(body).blocks
    const exact =
      written.length === sources.length &&
      written.every((block, j) => {
        const source = sources[j] as string
        return block.source === source || sameMeaning(block.source, source)
      })
    return { body, exact }
  }

  const close = write(false)
  if (close.exact) return close
  const spaced = write(true)
  return spaced.exact ? spaced : close
}
