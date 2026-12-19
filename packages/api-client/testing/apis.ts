// Every API of the apps, faked together: the other services ask the fake
// ms-provider who belongs to each organization.
import { contextUrl, createFakeContext } from './context'
import { createFakeDebts, debtsUrl } from './debts'
import { createFakeIntegrations, integrationsUrl } from './integrations'
import { createFakeProvider, providerUrl } from './provider'
import { readRequest, serveFake, toResponse, type Respond, type Routable } from './reply'

export const apiUrls = {
  provider: providerUrl,
  debts: debtsUrl,
  integrations: integrationsUrl,
  context: contextUrl
}

/** `identify` says whose token it is, or null for one that is not accepted. */
export function createFakeApis(identify: (token: string) => string | null) {
  const provider = createFakeProvider(identify)
  const isMember = (email: string, organization: string) =>
    Boolean(provider.roleOf(email, organization))
  const debts = createFakeDebts(identify, isMember)
  const context = createFakeContext(identify, isMember)
  const integrations = createFakeIntegrations(identify, provider.roleOf)
  const services: Array<[string, Respond]> = [
    [providerUrl, provider.respond],
    [debtsUrl, debts.respond],
    [integrationsUrl, integrations.respond],
    [contextUrl, context.respond]
  ]

  return {
    provider,
    debts,
    integrations,
    context,
    /** Replaces `fetch` in a unit test. */
    async fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const request = await readRequest(input, init)
      const service = services.find(([url]) => request.url.startsWith(`${url}/`))
      if (!service) throw new TypeError(`No fake answers ${request.url}`)
      return toResponse(service[1](request))
    },
    /** Answers a browser in place of every API. */
    async serve(target: Routable) {
      for (const [url, respond] of services) await serveFake(target, url, respond)
    }
  }
}

export type FakeApis = ReturnType<typeof createFakeApis>
