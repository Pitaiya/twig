import { describe, expect, it } from 'vitest'

import {
  createContextClient,
  createDebtsClient,
  createIntegrationsClient,
  createProviderClient
} from './clients'
import { getOrganizationGraph, listDebts, listOrganizations, listRepositories } from './index'

function capture(body: unknown) {
  const requests: Request[] = []
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(new Request(input, init))
    return Response.json(body)
  }
  return { requests, fetch }
}

describe('ms-provider client', () => {
  it('calls the given address with the token of the person', async () => {
    const { requests, fetch } = capture({ organizations: [] })
    const client = createProviderClient({
      baseUrl: 'https://provider.test',
      token: async () => 'id-token',
      fetch
    })

    const { data } = await listOrganizations({ client })

    expect(data).toEqual({ organizations: [] })
    expect(requests[0]?.url).toBe('https://provider.test/v1/organizations')
    expect(requests[0]?.headers.get('authorization')).toBe('Bearer id-token')
  })

  it('sends no credential when there is nobody signed in', async () => {
    const { requests, fetch } = capture({ organizations: [] })
    const client = createProviderClient({
      baseUrl: 'https://provider.test',
      token: async () => null,
      fetch
    })

    await listOrganizations({ client })

    expect(requests[0]?.headers.has('authorization')).toBe(false)
  })
})

describe('ms-debt-manager client', () => {
  it('puts the organization in the path and the filters in the query', async () => {
    const { requests, fetch } = capture({ debts: [] })
    const client = createDebtsClient({
      baseUrl: 'https://debts.test',
      token: async () => 'id-token',
      fetch
    })

    await listDebts({ client, path: { organization: 'acme' }, query: { status: 'open' } })

    expect(requests[0]?.url).toBe('https://debts.test/v1/organizations/acme/debts?status=open')
    expect(requests[0]?.headers.get('authorization')).toBe('Bearer id-token')
  })
})

describe('ms-integrations client', () => {
  it('calls the given address with the token of the person', async () => {
    const { requests, fetch } = capture({ repositories: [] })
    const client = createIntegrationsClient({
      baseUrl: 'https://integrations.test',
      token: async () => 'id-token',
      fetch
    })

    await listRepositories({ client, path: { organization: 'acme' } })

    expect(requests[0]?.url).toBe('https://integrations.test/v1/organizations/acme/repositories')
    expect(requests[0]?.headers.get('authorization')).toBe('Bearer id-token')
  })
})

describe('ms-context-manager client', () => {
  it('calls the given address with the token of the person', async () => {
    const { requests, fetch } = capture({})
    const client = createContextClient({
      baseUrl: 'https://context.test',
      token: async () => 'id-token',
      fetch
    })

    await getOrganizationGraph({ client, path: { organization: 'acme' } })

    expect(requests[0]?.url).toBe('https://context.test/v1/organizations/acme/graph')
    expect(requests[0]?.headers.get('authorization')).toBe('Bearer id-token')
  })
})
