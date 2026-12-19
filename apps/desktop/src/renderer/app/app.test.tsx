// @vitest-environment jsdom
import { createMemoryHistory } from '@tanstack/react-router'
import { createDevGateway } from '@twig/feature-auth'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { App } from './app'
import { fakeDesktop } from './fake-desktop'

beforeEach(() => localStorage.setItem('twig.language', 'pt-BR'))
afterEach(() => {
  cleanup()
  localStorage.clear()
})

function open() {
  window.twig = fakeDesktop([])
  render(<App gateway={createDevGateway()} history={createMemoryHistory()} />)
}

const workspace = () => screen.findByRole('heading', { name: 'Nenhum repositório aberto' })
const header = async (name: string) =>
  within(await screen.findByRole('banner')).findByRole('button', { name })

describe('desktop app', () => {
  it('works with local repositories without an account', async () => {
    open()
    expect(await workspace()).toBeDefined()
    expect(await header('Entrar')).toBeDefined()
    expect(screen.queryByLabelText('Senha')).toBeNull()
  })

  it('signs in and out from the header without leaving the screen', async () => {
    open()
    await userEvent.click(await header('Entrar'))
    const dialog = within(await screen.findByRole('dialog', { name: 'Entrar na conta' }))
    expect(dialog.getByText(/A conta é opcional/)).toBeDefined()

    await userEvent.type(dialog.getByLabelText('E-mail'), 'ana@pitaiya.dev')
    await userEvent.type(dialog.getByLabelText('Senha'), 'segredo')
    await userEvent.click(dialog.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByText('ana@pitaiya.dev')).toBeDefined()
    await userEvent.click(await header('Sair'))

    expect(await header('Entrar')).toBeDefined()
    expect(await workspace()).toBeDefined()
  })

  it('opens signed in when the account is remembered', async () => {
    await createDevGateway().signIn('ana@pitaiya.dev', 'segredo')
    open()
    expect(await header('Sair')).toBeDefined()
  })
})
