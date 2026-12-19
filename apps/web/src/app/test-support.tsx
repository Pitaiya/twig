// What the tests of the pages share: the app with every API faked.
import { createMemoryHistory } from '@tanstack/react-router'
import { createDevGateway, type AuthGateway } from '@twig/feature-auth'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { apiUrls, createFakeApis, providerUrl, type FakeApis } from '@twig/api-client/testing'
import { App, type ApiUrls } from './app'

/** The development login, whose token is the e-mail, as the fakes read it. */
function gateway(): AuthGateway {
  const dev = createDevGateway()
  return { ...dev, idToken: async () => (await dev.restore())?.user.email ?? null }
}

/** Every API faked, with fetch replaced. Tokens are the e-mail of the person. */
export function fakeApis(): FakeApis {
  const apis = createFakeApis((token) => token || null)
  vi.stubGlobal('fetch', apis.fetch)
  return apis
}

/** Creates an organization owned by `email`, straight in the fake. */
export function seedOrganization(apis: FakeApis, email: string, id: string, name: string) {
  apis.provider.respond({
    method: 'POST',
    url: `${providerUrl}/v1/organizations`,
    authorization: `Bearer ${email}`,
    text: JSON.stringify({ id, name })
  })
}

/** Brings `email` into an organization as a member, straight in the fake. */
export function seedMember(apis: FakeApis, owner: string, email: string, organization: string) {
  const invited = apis.provider.respond({
    method: 'POST',
    url: `${providerUrl}/v1/organizations/${organization}/invitations`,
    authorization: `Bearer ${owner}`,
    text: JSON.stringify({ email, role: 'member' })
  }).body as { invitation_token: string }
  apis.provider.respond({
    method: 'POST',
    url: `${providerUrl}/v1/invitations/accept`,
    authorization: `Bearer ${email}`,
    text: JSON.stringify({ invitation_token: invited.invitation_token })
  })
}

export function openApp(
  path: string,
  { api = apiUrls, openExternal }: { api?: ApiUrls; openExternal?: (url: string) => void } = {}
) {
  const history = createMemoryHistory({ initialEntries: [path] })
  render(<App gateway={gateway()} history={history} api={api} openExternal={openExternal} />)
  return history
}

export async function signIn(email: string, heading: string | RegExp) {
  await userEvent.type(await screen.findByLabelText('E-mail'), email)
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  await screen.findByRole('heading', { name: heading, level: 1 })
}
