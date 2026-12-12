import { composeStories } from '@storybook/react-vite'
import { cleanup, render } from '@testing-library/react'
import axe from 'axe-core'
import type { ComponentType } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import * as button from './components/button.stories'
import * as dialog from './components/dialog.stories'
import * as display from './components/display.stories'
import * as feedback from './components/feedback.stories'
import * as form from './components/form.stories'
import * as shell from './components/shell.stories'

afterEach(cleanup)

// Every story renders and passes the structural accessibility rules. Contrast
// needs a real browser and is checked end to end.
const groups = { button, dialog, display, feedback, form, shell }

describe.each(Object.entries(groups))('%s stories', (_group, stories) => {
  const composed = composeStories(stories) as unknown as Record<string, ComponentType>
  it.each(Object.entries(composed))('%s has no violation', async (_name, Story) => {
    render(<Story />)
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } }
    })
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
})
