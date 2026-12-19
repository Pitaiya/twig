// @vitest-environment jsdom
import { createMemoryHistory } from '@tanstack/react-router'
import type { OrganizationGraph } from '@twig/api-client'
import { apiUrls, createFakeApis, providerUrl, type FakeApis } from '@twig/api-client/testing'
import { createDevGateway, type AuthGateway } from '@twig/feature-auth'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { App, type ApiUrls } from './app'
import { fakeDesktop } from './fake-desktop'

const ana = 'ana@pitaiya.dev'
const api = { provider: apiUrls.provider, context: apiUrls.context }

const graph: OrganizationGraph = {
  generated_at: '2026-12-05T12:00:00Z',
  repositories: [{ full_name: 'acme/payments', commit: '0123456789abcdef' }],
  services: [
    { id: 'payments', present: true, criticality: 'high', repository: 'acme/payments' },
    { id: 'ledger', present: false }
  ],
  documents: [
    {
      id: 'payments:overview',
      service: 'payments',
      title: 'Visão do pagamento',
      present: true,
      type: 'service',
      path: 'docs/overview.md',
      repository: 'acme/payments'
    }
  ],
  service_edges: [{ from: 'payments', to: 'ledger', relation: 'depends_on' }],
  document_edges: [],
  problems: [{ repository: 'acme/payments', path: 'docs/old.md', code: 'invalid-yaml' }]
}

let apis: FakeApis

beforeEach(() => {
  localStorage.setItem('twig.language', 'pt-BR')
  apis = createFakeApis((token) => token || null)
  vi.stubGlobal('fetch', apis.fetch)
  apis.provider.respond({
    method: 'POST',
    url: `${providerUrl}/v1/organizations`,
    authorization: `Bearer ${ana}`,
    text: JSON.stringify({ id: 'acme', name: 'Acme' })
  })
  apis.context.setGraph('acme', graph)
  apis.context.setDocument('acme', {
    id: 'payments:overview',
    repository: 'acme/payments',
    path: 'docs/overview.md',
    commit: '0123456789abcdef',
    body: '\n# Visão do pagamento\n\n## Como cobra\n\nCobra o cartão.\n'
  })
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

/** The development login, whose token is the e-mail, as the fakes read it. */
function gateway(): AuthGateway {
  const dev = createDevGateway()
  return { ...dev, idToken: async () => (await dev.restore())?.user.email ?? null }
}

function open({ path = '/', urls = api }: { path?: string; urls?: ApiUrls } = {}) {
  window.twig = fakeDesktop([])
  const history = createMemoryHistory({ initialEntries: [path] })
  render(<App gateway={gateway()} history={history} api={urls} />)
  return history
}

async function signIn() {
  await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'Entrar na conta' }))
  await userEvent.type(dialog.getByLabelText('E-mail'), ana)
  await userEvent.type(dialog.getByLabelText('Senha'), 'segredo')
  await userEvent.click(dialog.getByRole('button', { name: 'Entrar' }))
  await screen.findByRole('button', { name: 'Sair' })
}

const services = async () => within(await screen.findByRole('navigation', { name: 'Serviços' }))
const names = async () =>
  (await services()).queryAllByRole('button').map((button) => button.textContent)

describe('the graph of an organization', () => {
  it('stays out of sight without an account', async () => {
    open()
    expect(await screen.findByRole('heading', { name: 'Nenhum repositório aberto' })).toBeDefined()
    expect(screen.queryByLabelText('Grafo de')).toBeNull()
  })

  it('stays out of sight when the APIs are not configured', async () => {
    open({ urls: {} })
    await signIn()
    expect(screen.queryByLabelText('Grafo de')).toBeNull()
  })

  it('shows the graph the server built, with its repositories and problems', async () => {
    const history = open()
    await signIn()
    await userEvent.selectOptions(await screen.findByLabelText('Grafo de'), 'acme')

    expect(await names()).toEqual(['ledgernão aberto', 'paymentsalta'])
    expect(screen.getByText('acme/payments')).toBeDefined()
    expect(screen.getByText('0123456')).toBeDefined()
    expect(screen.getByText('1 problema nos arquivos')).toBeDefined()
    expect(history.location.search).toContain('org=acme')
    // The local list and its button belong to this machine.
    expect(screen.queryByRole('button', { name: 'Abrir repositório' })).toBeNull()
  })

  it('opens a document of the organization to read only', async () => {
    open({ path: '/?org=acme' })
    await signIn()
    await userEvent.click((await services()).getByRole('button', { name: /payments/ }))
    const panel = within(await screen.findByRole('complementary', { name: 'Serviço payments' }))
    await userEvent.click(panel.getByRole('button', { name: /Visão do pagamento/ }))

    expect(await screen.findByRole('heading', { name: 'Como cobra' })).toBeDefined()
    expect(screen.getByText(/Lido de acme\/payments no commit 0123456/)).toBeDefined()
    expect(screen.getByText('acme/payments/docs/overview.md')).toBeDefined()
    const text = screen.getByRole('textbox', { name: 'Texto do documento, somente leitura' })
    expect(text.getAttribute('aria-readonly')).toBe('true')
    expect(text.getAttribute('contenteditable')).toBe('false')
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Voltar ao grafo' }))
    expect(await names()).toEqual(['ledgernão aberto', 'paymentsalta'])
  })

  it('says when a document of the organization cannot be read', async () => {
    open({ path: '/?org=acme&service=payments&doc=payments%3Agone' })
    await signIn()
    expect(
      await screen.findByText('Não foi possível carregar o documento da organização.')
    ).toBeDefined()
  })

  it('says when the graph cannot be loaded, and lets the person go back', async () => {
    apis.provider.respond({
      method: 'POST',
      url: `${providerUrl}/v1/organizations`,
      authorization: `Bearer ${ana}`,
      text: JSON.stringify({ id: 'globex', name: 'Globex' })
    })
    open({ path: '/?org=globex' })
    await signIn()
    expect(await screen.findByText(/Não foi possível carregar o grafo/)).toBeDefined()

    await userEvent.selectOptions(screen.getByLabelText('Grafo de'), '')
    expect(await screen.findByRole('heading', { name: 'Nenhum repositório aberto' })).toBeDefined()
  })

  it('goes back to this machine when the person signs out', async () => {
    open({ path: '/?org=acme' })
    await signIn()
    await services()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Nenhum repositório aberto' })).toBeDefined()
    )
    expect(screen.queryByLabelText('Grafo de')).toBeNull()
  })
})
