import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, type RouterHistory } from '@tanstack/react-router'
import {
  createDebtsClient,
  createIntegrationsClient,
  createProviderClient,
  type ServiceClientOptions
} from '@twig/api-client'
import { AuthGate, AuthProvider, authResources, type AuthGateway } from '@twig/feature-auth'
import { createI18n, I18nextProvider } from '@twig/i18n'
import { useState } from 'react'

import { DebtsContext } from '../features/debts'
import { IntegrationsContext } from '../features/integrations'
import { ProviderContext } from '../features/organizations'
import { DemoContext } from './current-organization'
import { appResources } from './resources'
import { createAppRouter } from './router'

/** The addresses of the APIs. Without one, the screens that need it say so. */
export interface ApiUrls {
  provider?: string
  debts?: string
  integrations?: string
}

export interface AppProps {
  gateway: AuthGateway
  history?: RouterHistory
  api?: ApiUrls
  /** Takes the person out of the app. By default, the browser goes there. */
  openExternal?: (url: string) => void
  /** Answers every call in place of the network, as the demonstration data does. */
  fetch?: typeof fetch
  /** Shows that the data on screen is made up (development builds only). */
  demo?: boolean
}

const leave = (url: string) => window.location.assign(url)

export function App({
  gateway,
  history,
  api = {},
  openExternal = leave,
  fetch,
  demo = false
}: AppProps) {
  const [i18n] = useState(() => createI18n({ ...authResources, ...appResources }))
  const [queryClient] = useState(() => new QueryClient())
  const [router] = useState(() => createAppRouter({ openExternal }, history))
  const [clients] = useState(() => {
    const options = (baseUrl: string): ServiceClientOptions => ({
      baseUrl,
      token: () => gateway.idToken(),
      ...(fetch && { fetch })
    })
    return {
      provider: api.provider ? createProviderClient(options(api.provider)) : null,
      debts: api.debts ? createDebtsClient(options(api.debts)) : null,
      integrations: api.integrations ? createIntegrationsClient(options(api.integrations)) : null
    }
  })

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider gateway={gateway}>
          <AuthGate>
            <ProviderContext value={clients.provider}>
              <DebtsContext value={clients.debts}>
                <IntegrationsContext value={clients.integrations}>
                  <DemoContext value={demo}>
                    <RouterProvider router={router} />
                  </DemoContext>
                </IntegrationsContext>
              </DebtsContext>
            </ProviderContext>
          </AuthGate>
        </AuthProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
