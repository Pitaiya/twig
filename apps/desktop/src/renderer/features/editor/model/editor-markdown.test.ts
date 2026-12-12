import { segmentBody } from '@twig/knowledge'
import { describe, expect, it } from 'vitest'

import { fromEditorMarkdown, toEditorMarkdown } from './editor-markdown'

const body = segmentBody(
  [
    'Text',
    '<div>\n```\nfenced inside\n```\n</div>',
    '<!-- pitaiya:begin a -->\n\nGenerated\n\n<!-- pitaiya:end a -->',
    'End'
  ]
    .join('\n\n')
    .replace(/\n/g, '\r\n')
)

describe('toEditorMarkdown', () => {
  it('shows what cannot be edited as fenced source with unix lines', () => {
    expect(toEditorMarkdown(body)).toBe(
      [
        'Text',
        '````pitaiya-raw\n<div>\n```\nfenced inside\n```\n</div>\n````',
        '```pitaiya-managed\n<!-- pitaiya:begin a -->\n\nGenerated\n\n<!-- pitaiya:end a -->\n```',
        'End'
      ].join('\n\n')
    )
  })

  it('also shows as source the blocks asked for', () => {
    expect(toEditorMarkdown(body, new Set([0]))).toMatch(/^```pitaiya-raw\nText\n```\n/)
  })
})

describe('fromEditorMarkdown', () => {
  it('restores what was shown as source', () => {
    const restored = fromEditorMarkdown(toEditorMarkdown(body)).blocks
    expect(restored.map((block) => block.kind)).toEqual(['markdown', 'raw', 'managed', 'markdown'])
    expect(restored.map((block) => block.source)).toEqual(
      body.blocks.map((block) => block.source.replace(/\r\n/g, '\n'))
    )
  })

  it('leaves ordinary code alone', () => {
    const [block] = fromEditorMarkdown('```ts\na\n```').blocks
    expect(block).toMatchObject({ kind: 'markdown', source: '```ts\na\n```' })
  })
})
