import { joinBody, segmentBody } from '@twig/knowledge'
import { describe, expect, it } from 'vitest'

import { merge } from './merge'

// The editor spells things its own way: here, it rewrites "*" bullets as "-".
const respell = (text: string) => text.replace(/\r\n/g, '\n').replace(/^\* /gm, '- ')

/** Opens `original`, lets `edit` change the editor's spelling of it, and saves. */
function save(original: string, edit: (text: string) => string) {
  const baseline = respell(joinBody(segmentBody(original)))
  return merge(segmentBody(original), segmentBody(baseline), segmentBody(edit(baseline)))
}

const doc = '\n# Title\nIntro stays *close*.\n\n* one\n* two\n\n\n\nLast.\n'

describe('merge', () => {
  it('returns the original when nothing changed, whatever the editor spelled', () => {
    expect(save(doc, (text) => text)).toEqual({ body: doc, exact: true })
  })

  it.each([
    ['the heading', '# Title', '# Other'],
    ['a paragraph after a heading without a blank line', 'Intro stays', 'Intro moves'],
    ['the last block', 'Last.', 'Final.']
  ])('rewrites only %s', (_name, from, to) => {
    expect(save(doc, (text) => text.replace(from, to))).toEqual({
      body: doc.replace(from, to),
      exact: true
    })
  })

  it('takes the editor spelling only for the block that was edited', () => {
    const result = save(doc, (text) => text.replace('- two', '- three'))
    expect(result).toEqual({ body: doc.replace('* one\n* two', '- one\n- three'), exact: true })
  })

  it('separates an added block with blank lines', () => {
    const result = save(doc, (text) => text.replace('- one', 'New.\n\n- one'))
    expect(result.body).toBe(doc.replace('* one', 'New.\n\n* one'))
    expect(result.exact).toBe(true)
  })

  it('adds a block at the end and keeps the final line break', () => {
    const result = save(doc, (text) => `${text.trimEnd()}\n\nMore.\n`)
    expect(result.body).toBe(`${doc.trimEnd()}\n\nMore.\n`)
  })

  it('does not invent a final line break', () => {
    const result = save('a\n\nb', (text) => text.replace('b', 'c'))
    expect(result.body).toBe('a\n\nc')
  })

  it('keeps blocks apart after one in the middle is removed', () => {
    const result = save('# T\ngone\n\n# U\n\nx\n', (text) => text.replace('gone\n\n# U\n\n', ''))
    expect(result).toEqual({ body: '# T\n\nx\n', exact: true })
  })

  it('writes new text with the line ending of the document', () => {
    const windows = doc.replace(/\n/g, '\r\n')
    const result = save(windows, (text) => text.replace('- two', '- three\n- four'))
    expect(result.body).toBe(windows.replace('* one\r\n* two', '- one\r\n- three\r\n- four'))
  })

  it('adds a blank line when an edit would glue two blocks', () => {
    const result = save('# T\ntext\n', (text) => text.replace('# T\n', 'T\n\n'))
    expect(result).toEqual({ body: 'T\n\ntext\n', exact: true })
  })

  it('keeps the leading text when everything is removed', () => {
    expect(save(doc, () => '').body).toBe('\n')
  })

  it('admits when the result would not read as the editor shows it', () => {
    const original = segmentBody('a\n')
    const current = { lead: '', blocks: [{ kind: 'raw' as const, source: 'x\n\ny', gap: '' }] }
    expect(merge(original, original, current).exact).toBe(false)
  })
})
