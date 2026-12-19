// @vitest-environment jsdom
import { createMemoryHistory } from '@tanstack/react-router'
import { createDevGateway } from '@twig/feature-auth'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { App } from './app'

beforeEach(() => localStorage.setItem('twig.language', 'pt-BR'))
afterEach(() => {
  cleanup()
  localStorage.clear()
})

const open = (path: string) =>
  render(
    <App gateway={createDevGateway()} history={createMemoryHistory({ initialEntries: [path] })} />
  )

async function signIn() {
  await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@pitaiya.dev')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

/** Opens the menu of the person at the bottom of the sidebar. */
const personMenu = async () =>
  userEvent.click(await screen.findByRole('button', { name: /ana@pitaiya\.dev/ }))

describe('web app', () => {
  it('keeps every page behind the login', async () => {
    open('/integrations')
    expect(await screen.findByLabelText('Senha')).toBeDefined()
    expect(screen.queryByRole('navigation')).toBeNull()

    await signIn()
    expect(await screen.findByRole('heading', { name: 'Integrações', level: 1 })).toBeDefined()
  })

  it('moves between the pages, and signs out from the menu of the person', async () => {
    open('/')
    await signIn()
    expect(await screen.findByRole('heading', { name: 'Débitos técnicos', level: 1 })).toBeDefined()

    await userEvent.click(screen.getByRole('link', { name: 'Integrações' }))
    expect(await screen.findByRole('heading', { name: 'Integrações', level: 1 })).toBeDefined()
    await userEvent.click(screen.getByRole('link', { name: 'Organização' }))
    expect(await screen.findByRole('heading', { name: 'Organização', level: 1 })).toBeDefined()

    await personMenu()
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Configurações' }))
    expect(await screen.findByRole('heading', { name: 'Configurações', level: 1 })).toBeDefined()

    await personMenu()
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Sair' }))
    expect(await screen.findByLabelText('Senha')).toBeDefined()
  })

  it('changes the language of every text from the menu of the person', async () => {
    open('/')
    await signIn()
    await personMenu()
    await userEvent.click(await screen.findByRole('menuitem', { name: 'English' }))
    expect(await screen.findByRole('heading', { name: 'Technical debts', level: 1 })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Integrations' })).toBeDefined()
  })

  it('opens help and feedback, whose sending is not built yet', async () => {
    open('/')
    await signIn()
    await personMenu()
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Ajuda e feedback' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar' }))
    expect(await screen.findByText('O envio de feedback ainda não está pronto.')).toBeDefined()
  })

  it('says when a page does not exist, with a way back', async () => {
    open('/nope')
    await signIn()
    expect(await screen.findByRole('heading', { name: 'Essa página não existe' })).toBeDefined()
    await userEvent.click(screen.getByRole('link', { name: 'Voltar aos débitos' }))
    expect(await screen.findByRole('heading', { name: 'Débitos técnicos', level: 1 })).toBeDefined()
  })

  it('takes the old list of organizations to the organization', async () => {
    open('/organizations')
    await signIn()
    expect(await screen.findByRole('heading', { name: 'Organização', level: 1 })).toBeDefined()
  })
})
