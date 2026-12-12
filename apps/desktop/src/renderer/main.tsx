import { createGateway } from '@twig/feature-auth'
import { applyStoredTheme } from '@twig/ui'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app/app'
import './app/styles.css'

// Without a Firebase configuration the login is a fake one, announced on screen.
const gateway = createGateway(import.meta.env)
applyStoredTheme()

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App
        gateway={gateway}
        api={{
          provider: import.meta.env.VITE_PROVIDER_URL,
          context: import.meta.env.VITE_CONTEXT_URL
        }}
      />
    </StrictMode>
  )
}
