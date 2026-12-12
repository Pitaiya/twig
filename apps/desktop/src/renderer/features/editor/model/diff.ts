import { common, sharedEnds } from './common'
import { unixLines } from './editor-markdown'

export type DiffLine =
  | { kind: 'same' | 'removed' | 'added'; text: string }
  /** Equal lines left out. */
  | { kind: 'gap'; count: number }

/** Beyond this many comparisons, the changed part is shown whole. */
const limit = 4_000_000
/** Equal lines kept around each change. */
const context = 3

function changes(before: string[], after: string[]): DiffLine[] {
  const pairs = before.length * after.length > limit ? [] : common(before, after)
  const found: DiffLine[] = []
  let i = 0
  let j = 0
  for (const [nextI, nextJ] of [...pairs, [before.length, after.length] as const]) {
    for (const text of before.slice(i, nextI)) found.push({ kind: 'removed', text })
    for (const text of after.slice(j, nextJ)) found.push({ kind: 'added', text })
    const kept = before[nextI]
    if (kept !== undefined) found.push({ kind: 'same', text: kept })
    i = nextI + 1
    j = nextJ + 1
  }
  return found
}

function fold(lines: DiffLine[]): DiffLine[] {
  const changed = (line: DiffLine) => line.kind === 'added' || line.kind === 'removed'
  const near = new Set<number>()
  lines.forEach((line, index) => {
    if (!changed(line)) return
    for (let n = index - context; n <= index + context; n++) near.add(n)
  })
  const folded: DiffLine[] = []
  lines.forEach((line, index) => {
    const last = folded.at(-1)
    if (near.has(index)) folded.push(line)
    else if (last?.kind === 'gap') last.count++
    else folded.push({ kind: 'gap', count: 1 })
  })
  return folded
}

/** What changed from one text to another, line by line. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = unixLines(before).split('\n')
  const b = unixLines(after).split('\n')
  const { head, tail } = sharedEnds(a, b)
  const same = (text: string): DiffLine => ({ kind: 'same', text })
  return fold([
    ...a.slice(0, head).map(same),
    ...changes(a.slice(head, a.length - tail), b.slice(head, b.length - tail)),
    ...a.slice(a.length - tail).map(same)
  ])
}
