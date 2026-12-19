import { segmentBody } from '@twig/knowledge'
import { describe, expect, it } from 'vitest'

import { toEditorMarkdown } from './editor-markdown'
import { opensFaithfully, planVisual } from './visual'

const body = segmentBody('# T\n\n```ts title\na\n```\n\n<div></div>\n')

describe('planVisual', () => {
  it('edits everything the editor reads faithfully', () => {
    expect(planVisual(body, (markdown) => markdown)).toBe(toEditorMarkdown(body))
  })

  it('keeps as source a block the editor would damage', () => {
    // Like Milkdown, it forgets what follows the language of a code block.
    const dropsTitle = (markdown: string) =>
      markdown.replace(/(?<!pitaiya-raw\n)```ts title/, '```ts')
    expect(planVisual(body, dropsTitle)).toBe(toEditorMarkdown(body, new Set([1])))
  })

  it('gives up when the blocks cannot be matched', () => {
    expect(planVisual(body, (markdown) => `${markdown}\n\nExtra`)).toBeNull()
  })
})

describe('opensFaithfully', () => {
  it('compares the meaning of text and the bytes of source blocks', () => {
    expect(opensFaithfully(segmentBody('* a'), segmentBody('- a'))).toBe(true)
    expect(opensFaithfully(segmentBody('* a'), segmentBody('- b'))).toBe(false)
    expect(opensFaithfully(segmentBody('a\n\nb'), segmentBody('a'))).toBe(false)
  })
})
