import type { Preview } from '@storybook/react-vite'
import { useEffect } from 'react'

import '../src/theme/theme.css'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: { title: 'Theme', items: ['light', 'dark'], dynamicTitle: true }
    }
  },
  initialGlobals: { theme: 'dark' },
  decorators: [
    (Story, context) => {
      const dark = context.globals['theme'] === 'dark'
      useEffect(() => {
        document.documentElement.classList.toggle('dark', dark)
      }, [dark])
      return <Story />
    }
  ]
}

export default preview
