// A stand-in for ms-integrations, with the rules of its contract that the
// screens depend on.
import type { GithubInstallation, Repository } from '../src/index'

import { bearer, refuse, segments, type FakeReply, type FakeRequest } from './reply'

export const integrationsUrl = 'http://integrations.test'

/** `roleOf` says the role of a person in an organization, or null for none. */
export function createFakeIntegrations(
  identify: (token: string) => string | null,
  roleOf: (email: string, organization: string) => 'owner' | 'member' | null
) {
  const installations = new Map<string, GithubInstallation[]>()
  const repositories = new Map<string, Repository[]>()
  let requested = 0

  const respond = ({ method, url, authorization, text }: FakeRequest): FakeReply => {
    const email = identify(bearer(authorization))
    if (!email) return refuse(401, 'unauthorized')
    // organizations/{id}/github/... or organizations/{id}/repositories/{repository}/settings
    const [, organization = '', area, resource] = segments(url)
    const role = roleOf(email, organization)
    if (!role) return refuse(404, 'not found')

    if (area === 'github' && resource === 'installations') {
      return { status: 200, body: { installations: installations.get(organization) ?? [] } }
    }
    if (area === 'github') {
      if (role !== 'owner') return refuse(403, 'forbidden')
      const state = `state-${organization}-${++requested}`
      return {
        status: 201,
        body: { install_url: `https://github.test/apps/pitaiya/installations/new?state=${state}` }
      }
    }
    if (method === 'GET') {
      return { status: 200, body: { repositories: repositories.get(organization) ?? [] } }
    }
    if (role !== 'owner') return refuse(403, 'forbidden')
    const found = repositories.get(organization)?.find((r) => r.id === resource)
    if (!found) return refuse(404, 'not found')
    Object.assign(found.settings, JSON.parse(text) as Partial<Repository['settings']>)
    return { status: 200, body: found.settings }
  }

  return {
    respond,
    /** Links an installation of the GitHub App and its repositories to an organization. */
    install(
      organization: string,
      installation: Pick<GithubInstallation, 'id' | 'account'> & Partial<GithubInstallation>,
      names: string[]
    ) {
      installations.set(organization, [
        ...(installations.get(organization) ?? []),
        {
          account_type: 'organization',
          status: 'active',
          created_at: '2026-12-05T12:00:00Z',
          ...installation
        }
      ])
      repositories.set(organization, [
        ...(repositories.get(organization) ?? []),
        ...names.map((name, index) => ({
          id: `${installation.id}-${index}`,
          full_name: name,
          installation_id: installation.id,
          settings: { pull_request_comments: false, check_run: false }
        }))
      ])
    },
    /** The repositories of an organization, as the service keeps them. */
    repositoriesOf: (organization: string) => repositories.get(organization) ?? []
  }
}

export type FakeIntegrations = ReturnType<typeof createFakeIntegrations>
