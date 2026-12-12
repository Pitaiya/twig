import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  answer,
  listGithubInstallations,
  listRepositories,
  requestGithubInstallation,
  updateRepositorySettings,
  type IntegrationsClient,
  type RepositorySettings
} from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useContext } from 'react'

import { IntegrationsContext } from './context'

/** Who is signed in and how to reach the API on their behalf. */
function useCaller() {
  const client = useContext(IntegrationsContext)
  const email = useAuth().session?.user.email ?? ''
  // The screens that call the API are only drawn when there is a client.
  return { client: client as IntegrationsClient, email }
}

// Every key carries the person: another one on the same machine sees none of it.
const installationsKey = (email: string, organization: string) => [
  'installations',
  email,
  organization
]
const repositoriesKey = (email: string, organization: string) => [
  'repositories',
  email,
  organization
]

export function useInstallations(organization: string) {
  const { client, email } = useCaller()
  return useQuery({
    queryKey: installationsKey(email, organization),
    queryFn: async () =>
      (await answer(listGithubInstallations({ client, path: { organization } }))).installations,
    retry: false
  })
}

export function useRepositories(organization: string) {
  const { client, email } = useCaller()
  return useQuery({
    queryKey: repositoriesKey(email, organization),
    queryFn: async () =>
      (await answer(listRepositories({ client, path: { organization } }))).repositories,
    retry: false
  })
}

/** Asks where to send the person to install the GitHub App. */
export function useRequestInstallation(organization: string) {
  const { client } = useCaller()
  return useMutation({
    mutationFn: async () =>
      (await answer(requestGithubInstallation({ client, path: { organization } }))).install_url
  })
}

export function useUpdateSettings(organization: string) {
  const { client, email } = useCaller()
  const cache = useQueryClient()
  return useMutation({
    mutationFn: ({ repository, body }: { repository: string; body: Partial<RepositorySettings> }) =>
      answer(updateRepositorySettings({ client, path: { organization, repository }, body })),
    onSuccess: () => cache.invalidateQueries({ queryKey: repositoriesKey(email, organization) })
  })
}
