// The source mode is a text area, which only knows unix line endings.
import { lineEnding } from '@twig/knowledge'

import { sharedEnds } from './common'
import { unixLines } from './editor-markdown'

export const toSourceText = unixLines

const lines = (text: string) => text.split(/(?<=\n)/)

/**
 * The text to write after an edit as source: the lines around the edit keep
 * their endings, and the edited ones take the ending of the document.
 */
export function fromSourceText(original: string, edited: string): string {
  const before = lines(original)
  const after = lines(edited)
  const { head, tail } = sharedEnds(before.map(unixLines), after)
  const eol = lineEnding(original)
  return [
    ...before.slice(0, head),
    ...after.slice(head, after.length - tail).map((line) => line.replace(/\n$/, eol)),
    ...before.slice(before.length - tail)
  ].join('')
}
