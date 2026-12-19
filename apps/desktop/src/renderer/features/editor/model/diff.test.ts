import { describe, expect, it } from 'vitest'

import { diffLines } from './diff'

const show = (before: string, after: string) =>
  diffLines(before, after).map((line) =>
    line.kind === 'gap'
      ? `… ${line.count}`
      : `${{ same: ' ', removed: '-', added: '+' }[line.kind]}${line.text}`
  )

const numbered = (count: number) => Array.from({ length: count }, (_, n) => `${n}`).join('\n')

describe('diffLines', () => {
  it('marks what was removed and added', () => {
    expect(show('a\nb\nc', 'a\nB\nc\nd')).toEqual([' a', '-b', '+B', ' c', '+d'])
  })

  it('says nothing about equal texts, whatever their line endings', () => {
    expect(show('a\r\nb\n', 'a\nb\n')).toEqual(['… 3'])
  })

  it('folds long runs of equal lines, keeping some around each change', () => {
    const before = numbered(20)
    expect(show(before, before.replace('10', 'ten'))).toEqual([
      '… 7',
      ' 7',
      ' 8',
      ' 9',
      '-10',
      '+ten',
      ' 11',
      ' 12',
      ' 13',
      '… 6'
    ])
  })

  it('gives up on matching lines when two long texts share almost nothing', () => {
    const lines = diffLines(numbered(3000), numbered(3000).replace(/^/gm, 'x'))
    expect(lines.filter((line) => line.kind === 'removed')).toHaveLength(3000)
    expect(lines.filter((line) => line.kind === 'added')).toHaveLength(3000)
  })
})
