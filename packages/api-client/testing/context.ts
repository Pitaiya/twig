// A stand-in for ms-context-manager: it answers with the graph and the
// documents a test gives it, to members only.
import type { OrganizationDocument, OrganizationGraph } from '../src/index'

import { bearer, refuse, segments, type FakeReply, type FakeRequest } from './reply'

export const contextUrl = 'http://context.test'

/** `isMember` says whether a person belongs to an organization. */
export function createFakeContext(
  identify: (token: string) => string | null,
  isMember: (email: string, organization: string) => boolean
) {
  const graphs = new Map<string, OrganizationGraph>()
  const documents = new Map<string, OrganizationDocument>()

  const respond = ({ url, authorization }: FakeRequest): FakeReply => {
    const email = identify(bearer(authorization))
    if (!email) return refuse(401, 'unauthorized')
    const [, organization = '', area, document = ''] = segments(url)
    if (!isMember(email, organization)) return refuse(404, 'not found')
    if (area === 'graph') {
      const graph = graphs.get(organization)
      return graph ? { status: 200, body: graph } : refuse(404, 'not found')
    }
    const found = documents.get(`${organization} ${document}`)
    return found ? { status: 200, body: found } : refuse(404, 'not found')
  }

  return {
    respond,
    /** What the service would have built for an organization. */
    setGraph(organization: string, graph: OrganizationGraph) {
      graphs.set(organization, graph)
    },
    /** A document of the default branch of one of its repositories. */
    setDocument(organization: string, document: OrganizationDocument) {
      documents.set(`${organization} ${document.id}`, document)
    }
  }
}

export type FakeContext = ReturnType<typeof createFakeContext>
