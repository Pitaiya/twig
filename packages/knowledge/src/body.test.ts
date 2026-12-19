import { describe, expect, it } from 'vitest'

import { joinBody, lineEnding, sameManagedBlocks, sameMeaning, segmentBody } from './body'

const sources = (body: string) => segmentBody(body).blocks.map((b) => b.source)
const kinds = (body: string) => segmentBody(body).blocks.map((b) => b.kind)

const mixed = `
# Title
Text right below, with *emphasis*.

- one
- two

| a | b |
|---|---|
| 1 | 2 |


\`\`\`ts
const a = 1
\`\`\`

End.

    indented code
`

describe('segmentBody', () => {
  it.each([
    ['mixed blocks', mixed],
    ['windows lines', mixed.replaceAll('\n', '\r\n')],
    ['no trailing newline', 'a\n\nb'],
    ['only blank lines', '\n\n  \n'],
    ['tabs', '-\tone\n\n\tmore\n\n\n\tcode with a tab\n\t\n'],
    ['nothing', '']
  ])('rebuilds %s byte for byte', (_name, body) => {
    expect(joinBody(segmentBody(body))).toBe(body)
  })

  it('cuts the top level blocks without their blank lines', () => {
    expect(sources(mixed)).toEqual([
      '# Title',
      'Text right below, with *emphasis*.',
      '- one\n- two',
      '| a | b |\n|---|---|\n| 1 | 2 |',
      '```ts\nconst a = 1\n```',
      'End.',
      '    indented code'
    ])
  })

  it.each([
    ['html', '<div>\nx\n</div>'],
    ['a comment', '<!-- note -->'],
    ['a link definition', '[docs]: https://example.com'],
    ['a reference link', 'See [the docs][docs].\n\n[docs]: https://example.com'],
    ['a footnote', 'Note[^1].\n\n[^1]: Here.']
  ])('keeps %s raw', (_name, body) => {
    expect(new Set(kinds(body))).toEqual(new Set(['raw']))
  })

  it('keeps inline code that mentions a marker editable', () => {
    expect(kinds('Blocks use `<!-- pitaiya:begin x -->`.')).toEqual(['markdown'])
  })

  const managed = `Before.

<!-- pitaiya:begin summary -->
Generated.

- list
<!-- pitaiya:end summary -->

After.`

  it('joins a managed region into one block', () => {
    const { blocks } = segmentBody(managed)
    expect(blocks.map((b) => b.kind)).toEqual(['markdown', 'managed', 'markdown'])
    expect(blocks[1]?.source.startsWith('<!-- pitaiya:begin summary -->')).toBe(true)
    expect(blocks[1]?.source.endsWith('<!-- pitaiya:end summary -->')).toBe(true)
  })

  it.each([
    ['never ends', 'a\n\n<!-- pitaiya:begin x -->\n\nb\n\nc', ['markdown', 'managed']],
    ['never began', 'a\n\n<!-- pitaiya:end x -->\n\nb', ['markdown', 'managed', 'markdown']],
    ['hides in a list', '- <!-- pitaiya:begin x --> <!-- pitaiya:end x -->', ['managed']]
  ])('locks a region that %s', (_name, body, expected) => {
    expect(kinds(body)).toEqual(expected)
  })

  it('tells whether managed blocks changed', () => {
    expect(sameManagedBlocks(managed, managed.replace('Before.', 'Changed.'))).toBe(true)
    expect(sameManagedBlocks(managed, managed.replace('Generated.', 'Edited.'))).toBe(false)
    expect(sameManagedBlocks(managed, 'Before.')).toBe(false)
    expect(sameManagedBlocks(managed, managed.replaceAll('\n', '\r\n'))).toBe(false)
  })
})

describe('sameMeaning', () => {
  it.each([
    ['* a\n* b', '- a\n- b'],
    ['__bold__ and *soft*', '**bold** and _soft_'],
    ['| a |\n|---|\n| 1 |', '| a   |\n| --- |\n| 1   |'],
    ['a\r\nb', 'a\nb']
  ])('accepts another spelling of %j', (a, b) => {
    expect(sameMeaning(a, b)).toBe(true)
  })

  it.each([
    ['a', 'b'],
    ['- [x] done', '- done'],
    ['```ts\na\n```', '```\na\n```'],
    ['[a](x "t")', '[a](x)'],
    ['a  \nb', 'a\nb']
  ])('notices the difference between %j and %j', (a, b) => {
    expect(sameMeaning(a, b)).toBe(false)
  })
})

describe('lineEnding', () => {
  it('follows the first line of the text', () => {
    expect(lineEnding('a\r\nb\n')).toBe('\r\n')
    expect(lineEnding('a\nb\r\n')).toBe('\n')
    expect(lineEnding('a')).toBe('\n')
  })
})
