// A stand-in for ms-provider, with the rules the screens depend on, so tests run
// the generated client without a server.
import {
  bearer,
  readRequest,
  refuse,
  segments,
  serveFake,
  toResponse,
  type FakeReply,
  type FakeRequest,
  type Routable
} from './reply'

interface Member {
  uid: string
  email: string
  role: 'owner' | 'member'
  joined_at: string
}

interface Organization {
  name: string
  active: boolean
  members: Member[]
}

export const providerUrl = 'http://provider.test'

/** `identify` says whose token it is, or null for one that is not accepted. */
export function createFakeProvider(identify: (token: string) => string | null) {
  const organizations = new Map<string, Organization>()
  const invitations = new Map<
    string,
    {
      organization: string
      email: string
      role: Member['role']
      invitedBy: string
      expired?: boolean
    }
  >()
  let invited = 0
  let down = false

  const joined = (email: string, role: Member['role']): Member => ({
    uid: `uid-${email}`,
    email,
    role,
    joined_at: '2026-12-05T12:00:00Z'
  })

  const respond = ({ method, url, authorization, text }: FakeRequest): FakeReply => {
    if (down) return refuse(500, 'internal error')
    const email = identify(bearer(authorization))
    if (!email) return refuse(401, 'unauthorized')
    const parts = segments(url)
    const body = text ? (JSON.parse(text) as Record<string, string>) : {}

    if (parts[0] === 'invitations' && method === 'GET') {
      const invitation = invitations.get(decodeURIComponent(parts[1] ?? ''))
      const organization = invitation && organizations.get(invitation.organization)
      if (invitation?.email !== email || !organization) return refuse(404, 'not found')
      if (invitation.expired) return refuse(409, 'invitation expired')
      return {
        status: 200,
        body: {
          organization: { id: invitation.organization, name: organization.name },
          role: invitation.role,
          invited_by: invitation.invitedBy,
          members: organization.members.length,
          expires_at: '2026-12-12T12:00:00Z'
        }
      }
    }

    if (parts[0] === 'invitations') {
      const token = body['invitation_token'] ?? ''
      const invitation = invitations.get(token)
      if (invitation?.email !== email || invitation.expired)
        return refuse(403, 'invitation refused')
      const organization = organizations.get(invitation.organization)
      if (!organization) return refuse(403, 'invitation refused')
      if (organization.members.some((m) => m.email === email)) {
        return refuse(409, 'already exists')
      }
      invitations.delete(token)
      organization.members.push(joined(email, invitation.role))
      return { status: 200, body: { organization_id: invitation.organization } }
    }

    const [, id, resource, uid] = parts
    if (!id) {
      if (method === 'GET') {
        const mine = [...organizations].flatMap(([key, { name, active, members }]) => {
          const me = members.find((m) => m.email === email)
          return me ? [{ id: key, name, active, role: me.role }] : []
        })
        return { status: 200, body: { organizations: mine } }
      }
      const key = body['id'] ?? ''
      if (organizations.has(key)) return refuse(409, 'already exists')
      organizations.set(key, {
        name: body['name'] ?? '',
        active: false,
        members: [joined(email, 'owner')]
      })
      return { status: 201, body: { id: key } }
    }

    const organization = organizations.get(id)
    const me = organization?.members.find((m) => m.email === email)
    if (!organization || !me) return refuse(404, 'not found')

    if (resource === 'invitations') {
      if (me.role !== 'owner') return refuse(403, 'forbidden')
      const token = `invitation-${++invited}`
      invitations.set(token, {
        organization: id,
        email: (body['email'] ?? '').toLowerCase(),
        role: body['role'] === 'owner' ? 'owner' : 'member',
        invitedBy: email
      })
      return {
        status: 201,
        body: { invitation_token: token, expires_at: '2026-12-12T12:00:00Z' }
      }
    }

    if (method === 'GET') return { status: 200, body: { members: organization.members } }
    const target = organization.members.find((m) => m.uid === uid)
    if (!target) return refuse(404, 'not found')
    if (target !== me && me.role !== 'owner') return refuse(403, 'forbidden')
    const owners = organization.members.filter((m) => m.role === 'owner')
    if (target.role === 'owner' && owners.length === 1) {
      return refuse(409, 'the last owner cannot be removed')
    }
    organization.members = organization.members.filter((m) => m !== target)
    return { status: 204 }
  }

  return {
    respond,
    /** The role of a person in an organization, or null for who is not a member. */
    roleOf(email: string, organization: string): Member['role'] | null {
      return organizations.get(organization)?.members.find((m) => m.email === email)?.role ?? null
    },
    /** Replaces `fetch` in a unit test. */
    async fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      return toResponse(respond(await readRequest(input, init)))
    },
    /** Activates an organization, as Pitaiya does for new ones. */
    activate(organization: string) {
      const found = organizations.get(organization)
      if (found) found.active = true
    },
    /** Lets an invitation run out, as seven days would. */
    expire(token: string) {
      const found = invitations.get(token)
      if (found) found.expired = true
    },
    /** Makes every call fail, as a broken server would. */
    breakDown: (broken = true) => void (down = broken)
  }
}

export type FakeProvider = ReturnType<typeof createFakeProvider>

/** Answers a browser in place of ms-provider. */
export async function serveFakeProvider(target: Routable, provider: FakeProvider): Promise<void> {
  await serveFake(target, providerUrl, provider.respond)
}
