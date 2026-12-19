// What the fake APIs share: their replies and how a browser reaches them.

export interface FakeReply {
  status: number
  body?: unknown
}

/** A request as the fakes read it. */
export interface FakeRequest {
  method: string
  url: string
  authorization: string | null
  text: string
}

export type Respond = (request: FakeRequest) => FakeReply

export const refuse = (status: number, error: string): FakeReply => ({ status, body: { error } })

export function toResponse(reply: FakeReply): Response {
  return reply.body === undefined
    ? new Response(null, { status: reply.status })
    : Response.json(reply.body, { status: reply.status })
}

export async function readRequest(input: RequestInfo | URL, init?: RequestInit) {
  const request = new Request(input, init)
  return {
    method: request.method,
    url: request.url,
    authorization: request.headers.get('authorization'),
    text: await request.text()
  }
}

/** The part of a Playwright page that serving a fake needs. */
export interface Routable {
  route(
    url: string,
    handler: (route: {
      request(): {
        method(): string
        url(): string
        headers(): Record<string, string>
        postData(): string | null
      }
      fulfill(reply: {
        status: number
        headers: Record<string, string>
        contentType: string
        body: string
      }): Promise<void>
    }) => Promise<void>
  ): Promise<unknown>
}

/** Answers a browser in place of the API at `baseUrl`. */
export async function serveFake(target: Routable, baseUrl: string, respond: Respond) {
  await target.route(`${baseUrl}/**`, async (route) => {
    const request = route.request()
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'authorization, content-type',
      'access-control-allow-methods': 'GET, POST, PATCH, DELETE'
    }
    // The browser asks before a PATCH or a DELETE with a token.
    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: cors, contentType: 'text/plain', body: '' })
      return
    }
    const reply = respond({
      method: request.method(),
      url: request.url(),
      authorization: request.headers()['authorization'] ?? null,
      text: request.postData() ?? ''
    })
    await route.fulfill({
      status: reply.status,
      headers: cors,
      contentType: 'application/json',
      body: reply.body === undefined ? '' : JSON.stringify(reply.body)
    })
  })
}

/** The segments of the path after the version, decoded. */
export const segments = (url: string) =>
  new URL(url).pathname.split('/').slice(2).map(decodeURIComponent)

export const bearer = (authorization: string | null) => authorization?.replace(/^Bearer /, '') ?? ''
