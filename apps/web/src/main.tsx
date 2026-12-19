import { createGateway, type AuthGateway } from '@twig/feature-auth'
import { applyStoredTheme } from '@twig/ui'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App, type AppProps } from './app/app'
import './app/styles.css'

// Without a Firebase configuration the login is a fake one, announced on screen.
const gateway = createGateway(import.meta.env, { google: true })
applyStoredTheme()

const api = {
  provider: import.meta.env.VITE_PROVIDER_URL,
  debts: import.meta.env.VITE_DEBTS_URL,
  integrations: import.meta.env.VITE_INTEGRATIONS_URL
}

/**
 * A development build without any API address runs on demonstration data,
 * announced in the sidebar. A production build never does: without an
 * address, the screens show a failure.
 */
async function props(): Promise<Pick<AppProps, 'gateway' | 'api' | 'fetch' | 'demo'>> {
  const none = !api.provider && !api.debts && !api.integrations
  if (!import.meta.env.DEV || !none) return { gateway, api }
  const { createDemo } = await import('./dev/demo')
  const demo = createDemo()
  // The fakes know a person by the e-mail in place of a token.
  const signed: AuthGateway = {
    ...gateway,
    idToken: async () => (await gateway.restore())?.user.email ?? null
  }
  return { gateway: signed, api: demo.urls, fetch: demo.fetch, demo: true }
}

const root = document.getElementById('root')
if (root) {
  void props().then((ready) =>
    createRoot(root).render(
      <StrictMode>
        <App {...ready} />
      </StrictMode>
    )
  )
}
