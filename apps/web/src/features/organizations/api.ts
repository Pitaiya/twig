import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  answer,
  acceptInvitation,
  createInvitation,
  createOrganization,
  getInvitation,
  listMembers,
  listOrganizations,
  removeMember,
  type ProviderClient,
  type Role
} from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useContext } from 'react'

import { ProviderContext } from './provider-context'

/** Who is signed in and how to reach the API on their behalf. */
function useCaller() {
  const client = useContext(ProviderContext)
  const email = useAuth().session?.user.email ?? ''
  // The screens that call the API are only drawn when there is a client.
  return { client: client as ProviderClient, email }
}

// Every key carries the person: another one on the same machine sees none of it.
const organizationsKey = (email: string) => ['organizations', email]
const membersKey = (email: string, organization: string) => ['members', email, organization]

export function useOrganizations() {
  const { client, email } = useCaller()
  return useQuery({
    queryKey: organizationsKey(email),
    queryFn: async () => (await answer(listOrganizations({ client }))).organizations,
    retry: false
  })
}

export function useMembers(organization: string) {
  const { client, email } = useCaller()
  return useQuery({
    queryKey: membersKey(email, organization),
    queryFn: async () => (await answer(listMembers({ client, path: { organization } }))).members,
    retry: false
  })
}

/**
 * Creates an organization. The list is refreshed by `useRefreshOrganizations`
 * when the person leaves the form, so the screen behind it does not change
 * while the form still shows what comes next.
 */
export function useCreateOrganization() {
  const { client } = useCaller()
  return useMutation({
    mutationFn: (body: { id: string; name: string }) => answer(createOrganization({ client, body }))
  })
}

export function useRefreshOrganizations() {
  const { email } = useCaller()
  const cache = useQueryClient()
  return () => cache.invalidateQueries({ queryKey: organizationsKey(email) })
}

export function useAcceptInvitation() {
  const { client, email } = useCaller()
  const cache = useQueryClient()
  return useMutation({
    mutationFn: (token: string) =>
      answer(acceptInvitation({ client, body: { invitation_token: token } })),
    onSuccess: () => cache.invalidateQueries({ queryKey: organizationsKey(email) })
  })
}

/** What an invitation is, before the person accepts it. */
export function usePreviewInvitation() {
  const { client } = useCaller()
  return useMutation({
    mutationFn: (token: string) => answer(getInvitation({ client, path: { token } }))
  })
}

export interface Invited {
  email: string
  token: string
  expiresAt: string
}

/**
 * One invitation per e-mail, in turn. Stops at the first refusal, keeping
 * what was created before it in `invited`.
 */
export function useInviteMany(organization: string) {
  const { client } = useCaller()
  return useMutation({
    mutationFn: async ({ emails, role }: { emails: string[]; role: Role }) => {
      const invited: Invited[] = []
      for (const email of emails) {
        try {
          const made = await answer(
            createInvitation({ client, path: { organization }, body: { email, role } })
          )
          invited.push({ email, token: made.invitation_token, expiresAt: made.expires_at })
        } catch (error) {
          throw Object.assign(error as Error, { invited, email })
        }
      }
      return invited
    }
  })
}

export function useRemoveMember(organization: string) {
  const { client, email } = useCaller()
  const cache = useQueryClient()
  return useMutation({
    mutationFn: (member: { uid: string; email: string }) =>
      answer(removeMember({ client, path: { organization, uid: member.uid } })),
    onSuccess: (_, member) =>
      // Who left may not read the members any more.
      cache.invalidateQueries({
        queryKey:
          member.email.toLowerCase() === email.toLowerCase()
            ? organizationsKey(email)
            : membersKey(email, organization)
      })
  })
}
