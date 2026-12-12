import * as context from './generated/context/client'
import * as debts from './generated/debts/client'
import * as integrations from './generated/integrations/client'
import * as provider from './generated/provider/client'

export interface ServiceClientOptions {
  baseUrl: string
  /** The ID token of who is signed in, or null for nobody. */
  token: () => Promise<string | null>
  fetch?: typeof fetch
}

const config = ({ baseUrl, token, fetch }: ServiceClientOptions) => ({
  baseUrl,
  fetch,
  auth: async () => (await token()) ?? undefined
})

/** A client of ms-provider. Pass it to each of its operations. */
export function createProviderClient(options: ServiceClientOptions): provider.Client {
  return provider.createClient(provider.createConfig(config(options)))
}

/** A client of ms-debt-manager. Pass it to each of its operations. */
export function createDebtsClient(options: ServiceClientOptions): debts.Client {
  return debts.createClient(debts.createConfig(config(options)))
}

/** A client of ms-integrations. Pass it to each of its operations. */
export function createIntegrationsClient(options: ServiceClientOptions): integrations.Client {
  return integrations.createClient(integrations.createConfig(config(options)))
}

/** A client of ms-context-manager. Pass it to each of its operations. */
export function createContextClient(options: ServiceClientOptions): context.Client {
  return context.createClient(context.createConfig(config(options)))
}
