import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, type RouterHistory } from '@tanstack/react-router'
import { createContextClient, createProviderClient } from '@twig/api-client'
import { AuthProvider, authResources, type AuthGateway } from '@twig/feature-auth'
import { createI18n, I18nextProvider } from '@twig/i18n'
import { useState } from 'react'

import { editorResources, UnsavedProvider } from '../features/editor'
import { graphResources } from '../features/graph'
import { knowledgeResources } from '../features/knowledge'
import { OrganizationApiContext, organizationResources } from '../features/organization'
import { workspaceResources } from '../features/workspace'

import { appResources } from './resources'
import { createAppRouter } from './router'

// Switching to another program does not hide the window, but the files may have
// changed meanwhile: coming back reads them again.
focusManager.setEventListener((setFocused) => {
  const focus = () => setFocused(true)
  const blur = () => setFocused(false)
  window.addEventListener('focus', focus)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('focus', focus)
    window.removeEventListener('blur', blur)
  }
})

/** The addresses of the APIs the account reaches. Without both, there is only this machine. */
export interface ApiUrls {
  provider?: string
  context?: string
}

export interface AppProps {
  gateway: AuthGateway
  history?: RouterHistory
  api?: ApiUrls
}

export function App({ gateway, history, api = {} }: AppProps) {
  const [i18n] = useState(() =>
    createI18n({
      ...authResources,
      ...appResources,
      ...workspaceResources,
      ...graphResources,
      ...knowledgeResources,
      ...editorResources,
      ...organizationResources
    })
  )
  const [queryClient] = useState(
    // The data comes from this machine: asking again would not help.
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
  )
  const [router] = useState(() => createAppRouter(history))
  const [apis] = useState(() => {
    if (!api.provider || !api.context) return null
    const token = () => gateway.idToken()
    return {
      provider: createProviderClient({ baseUrl: api.provider, token }),
      context: createContextClient({ baseUrl: api.context, token })
    }
  })

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider gateway={gateway}>
          <OrganizationApiContext value={apis}>
            <UnsavedProvider>
              {/* No gate: local repositories need no account. */}
              <RouterProvider router={router} />
            </UnsavedProvider>
          </OrganizationApiContext>
        </AuthProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
