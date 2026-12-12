// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrls, type FakeApis } from '@twig/api-client/testing'
import { fakeApis, openApp, seedMember, seedOrganization, signIn } from './test-support'

const ana = 'ana@pitaiya.dev'
const bruno = 'bruno@pitaiya.dev'
const title = 'Integrações'

let apis: FakeApis

beforeEach(() => {
  localStorage.setItem('twig.language', 'pt-BR')
  apis = fakeApis()
  seedOrganization(apis, ana, 'acme', 'Acme')
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

const toggle = (name: string) => screen.getByRole('switch', { name })

async function openGithub() {
  await userEvent.click(await screen.findByRole('link', { name: 'GitHub' }))
  return screen.findByRole('heading', { name: /GitHub/, level: 1 })
}

describe('integrations', () => {
  it('says that the integrations could not load when their API has no address', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    openApp('/integrations', { api: { provider: apiUrls.provider } })
    await signIn(ana, title)
    expect(await screen.findByText('Não conseguimos carregar as integrações')).toBeDefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ms-integrations'))
  })

  it('shows the catalog by category and by name, the connected ones apart', async () => {
    apis.integrations.install('acme', { id: 'i1', account: 'acme-corp' }, ['acme-corp/shop'])
    const history = openApp('/integrations')
    await signIn(ana, title)

    expect(await screen.findByRole('heading', { name: 'Conectadas', level: 2 })).toBeDefined()
    const connected = within(
      screen.getByRole('heading', { name: 'Conectadas' }).closest('section') as HTMLElement
    )
    expect(connected.getByRole('link', { name: 'GitHub' })).toBeDefined()
    expect(connected.getByText('1 conta · 1 repositório')).toBeDefined()

    await userEvent.click(screen.getByRole('tab', { name: 'Kanban' }))
    await vi.waitFor(() => expect(history.location.search).toContain('category=kanban'))
    expect(screen.queryByRole('heading', { name: 'Conectadas' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Jira' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Sentry' })).toBeNull()

    await userEvent.click(screen.getByRole('tab', { name: 'Todas' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar integração' }), 'zzz')
    expect(await screen.findByText('Nenhuma integração com esse nome')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(await screen.findByRole('link', { name: 'Notion' })).toBeDefined()
  })

  it('sends an owner to GitHub to connect the app', async () => {
    const openExternal = vi.fn()
    openApp('/integrations', { openExternal })
    await signIn(ana, title)
    await openGithub()

    expect(await screen.findByText(/Nenhuma conta do GitHub conectada/)).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Conectar' }))
    await vi.waitFor(() =>
      expect(openExternal).toHaveBeenCalledWith(
        'https://github.test/apps/pitaiya/installations/new?state=state-acme-1'
      )
    )
  })

  it('takes the return from GitHub to its page, connected or refused', async () => {
    const history = openApp('/integrations?organization=acme&github=connected')
    await signIn(ana, /^GitHub/)
    expect(await screen.findByText(/GitHub conectado/)).toBeDefined()
    expect(history.location.pathname).toBe('/integrations/github')
    cleanup()

    // Still signed in.
    openApp('/integrations?github=refused')
    expect(await screen.findByText(/O GitHub não foi conectado/)).toBeDefined()
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeDefined()
  })

  it('lists the accounts and lets an owner switch each repository', async () => {
    apis.integrations.install('acme', { id: 'i1', account: 'acme-corp' }, ['acme-corp/shop'])
    apis.integrations.install(
      'acme',
      { id: 'i2', account: 'ana', account_type: 'user', status: 'suspended' },
      ['ana/tools']
    )
    const openExternal = vi.fn()
    openApp('/integrations/github', { openExternal })
    await signIn(ana, /^GitHub/)

    expect(await screen.findByText('acme-corp')).toBeDefined()
    expect(screen.getByText('Suspensa')).toBeDefined()
    expect(screen.getByText(/Uma instalação suspensa/)).toBeDefined()
    expect(screen.getByRole('button', { name: 'Conectar outra conta' })).toBeDefined()
    expect(screen.getByText('Nunca escreve no seu código, abre PRs ou faz merge.')).toBeDefined()

    const comments = toggle('Comentar PRs em acme-corp/shop')
    expect(comments.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(comments)
    await vi.waitFor(() =>
      expect(toggle('Comentar PRs em acme-corp/shop').getAttribute('aria-checked')).toBe('true')
    )
    expect(await screen.findByText('Configuração de acme-corp/shop salva.')).toBeDefined()
    await userEvent.click(toggle('Check Run em ana/tools'))
    await vi.waitFor(() =>
      expect(apis.integrations.repositoriesOf('acme')[1]?.settings).toEqual({
        pull_request_comments: false,
        check_run: true
      })
    )

    await userEvent.click(screen.getByRole('button', { name: 'Desconectar no GitHub' }))
    expect(openExternal).toHaveBeenCalledWith('https://github.com/settings/installations')
  })

  it('shows a member the integrations without letting them change', async () => {
    seedMember(apis, ana, bruno, 'acme')
    apis.integrations.install('acme', { id: 'i1', account: 'acme-corp' }, ['acme-corp/shop'])
    openApp('/integrations')
    await signIn(bruno, title)
    expect(await screen.findByText(/Só donos da organização conectam e mudam/)).toBeDefined()
    await openGithub()

    expect(await screen.findByText('acme-corp')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Conectar/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Desconectar no GitHub' })).toBeNull()
    const row = within(screen.getByRole('row', { name: /acme-corp\/shop/ }))
    for (const box of row.getAllByRole('switch')) {
      expect((box as HTMLButtonElement).disabled).toBe(true)
    }
  })

  it('shows what is coming and what is not built yet', async () => {
    openApp('/integrations/jira')
    await signIn(ana, /^Jira/)
    await userEvent.click(screen.getByRole('button', { name: 'Conectar' }))
    expect(await screen.findByText('Essa integração ainda não está pronta.')).toBeDefined()
    cleanup()

    // Still signed in.
    openApp('/integrations/sentry')
    await screen.findByRole('heading', { name: /^Sentry/, level: 1 })
    expect(screen.getByText(/Estamos construindo essa integração/)).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Conectar' })).toBeNull()
    cleanup()

    openApp('/integrations/nope')
    expect(await screen.findByText('Essa integração não existe')).toBeDefined()
    await userEvent.click(screen.getByRole('link', { name: 'Ver o catálogo' }))
    expect(await screen.findByRole('heading', { name: title, level: 1 })).toBeDefined()
  })

  it('keeps the result of an installation out of another organization', async () => {
    seedOrganization(apis, ana, 'globex', 'Globex')
    const history = openApp('/integrations?organization=acme&github=connected')
    await signIn(ana, /^GitHub/)
    expect(await screen.findByText(/GitHub conectado/)).toBeDefined()

    await userEvent.click(screen.getByRole('button', { name: /Aguardando ativação/ }))
    await userEvent.click(await screen.findByRole('menuitem', { name: /Globex/ }))
    await vi.waitFor(() => expect(history.location.search).toBe('?organization=globex'))
    expect(screen.queryByText(/GitHub conectado/)).toBeNull()
  })
})
