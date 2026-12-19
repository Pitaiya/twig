import { describe, expect, it } from 'vitest'

import { parseKanbanLink } from './links'

describe('a pasted kanban link', () => {
  it('reads Jira, Linear and GitHub', () => {
    expect(parseKanbanLink(' https://pitaiya.atlassian.net/browse/TASK-42 ', 'story')).toEqual({
      provider: 'jira',
      key: 'TASK-42',
      url: 'https://pitaiya.atlassian.net/browse/TASK-42',
      type: 'story',
      done: false
    })
    expect(parseKanbanLink('https://linear.app/pitaiya/issue/ENG-7/retry', 'subtask')?.key).toBe(
      'ENG-7'
    )
    expect(parseKanbanLink('https://github.com/pitaiya/web/issues/12', 'story')?.key).toBe(
      'pitaiya/web#12'
    )
  })

  it('refuses anything else', () => {
    for (const text of [
      'TASK-42',
      'http://x.atlassian.net/browse/TASK-1',
      'https://github.com/a/b/pull/3',
      'https://example.com/issue/ENG-1'
    ]) {
      expect(parseKanbanLink(text, 'story')).toBeNull()
    }
  })
})
