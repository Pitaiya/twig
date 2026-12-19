// @vitest-environment jsdom
import { createMemoryHistory } from '@tanstack/react-router'
import { createDevGateway } from '@twig/feature-auth'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { DesktopApi } from '../../shared/api'
import { App } from './app'
import { fakeDesktop } from './fake-desktop'

// Nobody is signed in: local repositories need no account.
beforeEach(() => localStorage.setItem('twig.language', 'pt-BR'))
afterEach(() => {
  cleanup()
  localStorage.clear()
})

function open(desktop: DesktopApi = fakeDesktop(), path = '/') {
  window.twig = desktop
  const history = createMemoryHistory({ initialEntries: [path] })
  render(<App gateway={createDevGateway()} history={history} />)
  return history
}

const services = async () => within(await screen.findByRole('navigation', { name: 'Serviços' }))
const names = async () =>
  (await services()).queryAllByRole('button').map((button) => button.textContent)

describe('the desktop workspace', () => {
  it('opens a repository and shows its services, missing ones included', async () => {
    open(fakeDesktop([]))
    expect(await screen.findByRole('heading', { name: 'Nenhum repositório aberto' })).toBeDefined()

    await userEvent.click(screen.getByRole('button', { name: 'Abrir repositório' }))

    expect(await names()).toEqual(['dbnão aberto', 'paycrítica', 'shopmédia'])
  })

  it('shows the documents of a service and the text of a document', async () => {
    const history = open()
    await userEvent.click((await services()).getByRole('button', { name: /pay/ }))

    const panel = within(await screen.findByRole('complementary', { name: 'Serviço pay' }))
    await userEvent.click(panel.getByRole('button', { name: /Visão geral/ }))

    expect(await screen.findByRole('heading', { name: 'Como funciona' })).toBeDefined()
    expect(screen.getByText('docs/overview.md')).toBeDefined()
    expect(history.location.search).toContain('service=pay')
    expect(history.location.search).toContain('doc=pay')
  })

  it('opens what the address says', async () => {
    open(fakeDesktop(), '/?service=pay&doc=pay%3Arefunds')
    expect(await screen.findByText('Devolve.')).toBeDefined()
  })

  it('says when the document in the address is gone', async () => {
    open(fakeDesktop(), '/?service=pay&doc=pay%3Anothing')
    expect(await screen.findByText('Não foi possível abrir o documento.')).toBeDefined()
  })

  it('searches services by name and by document title', async () => {
    open()
    const search = await screen.findByRole('searchbox', { name: 'Buscar' })

    await userEvent.type(search, 'sho')
    await waitFor(async () => expect(await names()).toEqual(['shopmédia']))

    await userEvent.clear(search)
    await userEvent.type(search, 'reemb')
    await waitFor(async () => expect(await names()).toEqual(['paycrítica']))
  })

  it('filters by criticality', async () => {
    open()
    await userEvent.click(await screen.findByRole('checkbox', { name: 'crítica' }))
    await waitFor(async () => expect(await names()).toEqual(['paycrítica']))
  })

  it('lists what could not be read', async () => {
    open()
    await userEvent.click(await screen.findByText('1 problema nos arquivos'))
    expect(screen.getByText('repo-bbb222/service.yaml: campo inválido (criticality)')).toBeDefined()
  })

  it('forgets a repository', async () => {
    open()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remover repo-aaa111 da lista' })
    )
    await waitFor(async () => expect(await names()).toEqual(['shopmédia']))
  })

  it('says when the repositories cannot be read', async () => {
    open({ ...fakeDesktop(), getWorkspace: () => Promise.reject(new Error('disk')) })
    expect(await screen.findByText('Não foi possível ler os repositórios.')).toBeDefined()
  })
})
