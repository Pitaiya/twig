import { describe, expect, it } from 'vitest'

import { fromSourceText, toSourceText } from './source-text'

const roundTrip = (original: string, edit: (text: string) => string = (text) => text) =>
  fromSourceText(original, edit(toSourceText(original)))

const windows = '\r\n# A\r\n\r\none\r\ntwo\r\n'
const mixed = 'a\r\nb\nc\r\nd\n'

describe('editing as source text', () => {
  it.each([
    ['unix', '\n# A\n\none\n'],
    ['windows', windows],
    ['mixed', mixed],
    ['unterminated', 'a\r\nb'],
    ['empty', '']
  ])('keeps %s line endings when nothing changes', (_name, original) => {
    expect(roundTrip(original)).toBe(original)
  })

  it('shows only unix lines, as a text area does', () => {
    expect(toSourceText(mixed)).toBe('a\nb\nc\nd\n')
  })

  it('writes new lines with the ending of the document', () => {
    expect(roundTrip(windows, (text) => text.replace('one', 'one\nand a half'))).toBe(
      windows.replace('one\r\n', 'one\r\nand a half\r\n')
    )
  })

  it('keeps the endings around an edit in a mixed document', () => {
    expect(roundTrip(mixed, (text) => text.replace('b', 'B'))).toBe('a\r\nB\r\nc\r\nd\n')
  })

  it('handles lines added at the end and removed at the start', () => {
    expect(roundTrip(windows, (text) => `${text}more\n`)).toBe(`${windows}more\r\n`)
    expect(roundTrip(mixed, (text) => text.slice(2))).toBe('b\nc\r\nd\n')
  })

  it('does not count the same line twice when text repeats', () => {
    expect(roundTrip('a\na\n', (text) => `a\n${text}`)).toBe('a\na\na\n')
  })
})
