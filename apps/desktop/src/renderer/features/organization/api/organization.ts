import { useQuery } from '@tanstack/react-query'
import {
  answer,
  getOrganizationDocument,
  getOrganizationGraph,
  listOrganizations
} from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useContext } from 'react'

import { toGraph } from '../model/graph'
import { OrganizationApiContext, type OrganizationApis } from './context'

/** Who is signed in and how to reach the APIs on their behalf. */
function useCaller() {
  const apis = useContext(OrganizationApiContext)
  const email = useAuth().session?.user.email ?? ''
  // The screens that call the APIs are only drawn when there are clients and a person.
  return { apis: apis as OrganizationApis, email }
}

// Every key carries the person: another one on the same machine sees none of it.

/** The organizations of the person, to choose where the graph comes from. */
export function useOrganizations() {
  const { apis, email } = useCaller()
  return useQuery({
    queryKey: ['organizations', email],
    queryFn: async () => (await answer(listOrganizations({ client: apis.provider }))).organizations
  })
}

/** The graph the server built from the repositories of the organization. */
export function useOrganizationGraph(organization: string) {
  const { apis, email } = useCaller()
  return useQuery({
    queryKey: ['organization-graph', email, organization],
    queryFn: async () => {
      const graph = await answer(
        getOrganizationGraph({ client: apis.context, path: { organization } })
      )
      return { graph: toGraph(graph), repositories: graph.repositories, at: graph.generated_at }
    }
  })
}

/** One document of the organization, as the default branch has it. */
export function useOrganizationDocument(organization: string, document: string) {
  const { apis, email } = useCaller()
  return useQuery({
    queryKey: ['organization-document', email, organization, document],
    queryFn: () =>
      answer(getOrganizationDocument({ client: apis.context, path: { organization, document } }))
  })
}
