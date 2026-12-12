import { describe, expect, it } from 'vitest'

import { splitFrontmatter } from './frontmatter'

describe('splitFrontmatter', () => {
  it.each([
    ['unix lines', '---\nid: a\n---\n\n# A\n', '---\nid: a\n---\n', '\n# A\n'],
    ['windows lines', '---\r\nid: a\r\n---\r\nbody', '---\r\nid: a\r\n---\r\n', 'body'],
    ['a byte order mark', '\uFEFF---\nid: a\n---\nx', '\uFEFF---\nid: a\n---\n', 'x'],
    ['no body', '---\nid: a\n---', '---\nid: a\n---', ''],
    ['an empty header', '---\n---\nx', '---\n---\n', 'x'],
    ['no header', '# A\n\n---\n', '', '# A\n\n---\n'],
    ['an unclosed header', '---\nid: a\n', '', '---\nid: a\n'],
    ['only a byte order mark', '\uFEFF# A', '\uFEFF', '# A']
  ])('keeps every byte with %s', (_name, text, header, body) => {
    expect(splitFrontmatter(text)).toEqual({ header, body })
  })
})
