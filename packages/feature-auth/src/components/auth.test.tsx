import { createI18n, I18nextProvider } from '@twig/i18n'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { useAuth } from '../hooks/use-auth'
import { authResources } from '../locales/resources'
import { AuthError, type AuthGateway } from '../model/gateway'
import type { Session } from '../model/session'
import { AuthGate } from './auth-gate'
import { AuthProvider } from './auth-provider'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

const session: Session = { user: { email: 'ana@pitaiya.dev' }, verifiedAt: 0 }

function fakeGateway(overrides: Partial<AuthGateway> = {}): AuthGateway {
  return {
    isDevelopment: false,
    restore: async () => null,
    signIn: async () => session,
    idToken: async () => null,
    signOut: async () => {},
    ...overrides
  }
}

function Home() {
  const auth = useAuth()
  return <button onClick={() => void auth.signOut()}>Sair de {auth.session?.user.email}</button>
}

function open(gateway: AuthGateway) {
  const i18n = createI18n(authResources, { preferred: ['pt-BR'] })
  render(
    <I18nextProvider i18n={i18n}>
      <AuthProvider gateway={gateway}>
        <AuthGate>
          <Home />
        </AuthGate>
      </AuthProvider>
    </I18nextProvider>
  )
}

const isOpen = (field: HTMLElement) => field.closest('[inert]') === null

async function typeEmail(email: string) {
  await userEvent.type(await screen.findByLabelText('E-mail'), email)
}

async function fill(email: string, password: string) {
  await typeEmail(email)
  const field = screen.getByLabelText('Senha')
  await waitFor(() => expect(isOpen(field)).toBe(true))
  await userEvent.type(field, password)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('AuthGate', () => {
  it('asks for a login, shows the content and returns after signing out', async () => {
    const calls: string[][] = []
    open(
      fakeGateway({
        signIn: async (email, password) => {
          calls.push([email, password])
          return session
        }
      })
    )

    await fill('ana@pitaiya.dev', 'segredo')
    await userEvent.click(await screen.findByRole('button', { name: /Sair de ana/ }))

    expect(calls).toEqual([['ana@pitaiya.dev', 'segredo']])
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeDefined()
  })

  it('opens directly with a remembered session', async () => {
    open(fakeGateway({ restore: async () => session }))
    expect(await screen.findByRole('button', { name: /Sair de ana/ })).toBeDefined()
    expect(screen.queryByLabelText('Senha')).toBeNull()
  })

  it('asks for a login when the session cannot be read', async () => {
    open(fakeGateway({ restore: () => Promise.reject(new Error('broken')) }))
    expect(await screen.findByLabelText('Senha')).toBeDefined()
  })

  it('keeps the password closed until the e-mail looks right', async () => {
    open(fakeGateway())
    const password = await screen.findByLabelText('Senha')
    expect(isOpen(password)).toBe(false)

    await typeEmail('ana@')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(isOpen(password)).toBe(false)

    await typeEmail('pitaiya.dev')
    await waitFor(() => expect(isOpen(password)).toBe(true))

    await userEvent.clear(screen.getByLabelText('E-mail'))
    expect(isOpen(password)).toBe(false)
  })

  it('does not call the gateway with an incomplete form', async () => {
    let calls = 0
    open(fakeGateway({ signIn: async () => (calls++, session) }))

    await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }))
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Informe seu e-mail para entrar.'
    )

    await typeEmail('ana@pitaiya')
    // The balloon closes as soon as the person types again.
    expect(screen.getByLabelText('E-mail').getAttribute('aria-invalid')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText(/Esse e-mail não parece completo/)).toBeDefined()

    await typeEmail('.dev')
    await waitFor(() => expect(isOpen(screen.getByLabelText('Senha'))).toBe(true))
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Informe sua senha para entrar.')).toBeDefined()
    expect(calls).toBe(0)
  })

  it('opens the password instead of failing when the e-mail is sent early', async () => {
    let calls = 0
    open(fakeGateway({ signIn: async () => (calls++, session) }))
    await typeEmail('ana@pitaiya.dev{Enter}')

    const password = screen.getByLabelText('Senha')
    await waitFor(() => expect(document.activeElement).toBe(password))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(calls).toBe(0)
  })

  it('closes the balloon when the person types again', async () => {
    open(fakeGateway({ signIn: () => Promise.reject(new AuthError('invalid-credentials')) }))
    await fill('ana@pitaiya.dev', 'segredo')
    expect(await screen.findByText(/E-mail ou senha incorretos/)).toBeDefined()

    await userEvent.type(screen.getByLabelText('Senha'), '!')
    expect(screen.getByLabelText('Senha').getAttribute('aria-invalid')).toBeNull()
  })

  it.each([
    ['Esqueci a senha', 'Recuperar a senha ainda não está pronto.'],
    ['Entrar com GitHub', 'Entrar com GitHub ainda não está pronto.'],
    ['Entrar com Google', 'Entrar com Google ainda não está pronto aqui.'],
    ['Criar conta', 'Criar conta ainda não está pronto.']
  ])('says that %s is not ready yet', async (name, message) => {
    open(fakeGateway())
    await typeEmail('ana@pitaiya.dev')
    await waitFor(() => expect(isOpen(screen.getByLabelText('Senha'))).toBe(true))
    await userEvent.click(screen.getByRole('button', { name }))
    expect(await screen.findByText(message)).toBeDefined()
  })

  it.each([
    [new AuthError('invalid-credentials'), 'E-mail ou senha incorretos. Confira e tente de novo.'],
    [new AuthError('offline'), 'Sem conexão. Conecte-se para entrar.'],
    [new AuthError('too-many-attempts'), 'Muitas tentativas. Espere um pouco e tente de novo.'],
    [new Error('boom'), 'Não foi possível entrar. Tente de novo.']
  ])('explains why signing in failed: %s', async (error, message) => {
    open(fakeGateway({ signIn: () => Promise.reject(error) }))
    await fill('ana@pitaiya.dev', 'segredo')
    expect((await screen.findByRole('alert')).textContent).toContain(message)
  })

  it('does not reach Google when the gateway does not offer it', async () => {
    let calls = 0
    open(fakeGateway({ signIn: async () => (calls++, session) }))
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
    expect(await screen.findByText(/ainda não está pronto/)).toBeDefined()
    expect(calls).toBe(0)
  })

  it('signs in with Google without filling the form', async () => {
    open(fakeGateway({ signInWithGoogle: async () => session }))
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
    expect(await screen.findByRole('button', { name: /Sair de ana/ })).toBeDefined()
  })

  it.each([
    ['popup-blocked', 'O navegador bloqueou a janela do Google. Libere pop-ups e tente de novo.'],
    ['other-method', 'Este e-mail já entra de outro jeito. Use e-mail e senha.']
  ] as const)('explains why Google failed: %s', async (code, message) => {
    open(fakeGateway({ signInWithGoogle: () => Promise.reject(new AuthError(code)) }))
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
    expect((await screen.findByRole('alert')).textContent).toContain(message)
  })

  it('stays quiet when the person closes the Google window', async () => {
    let calls = 0
    open(
      fakeGateway({
        signInWithGoogle: () => (calls++, Promise.reject(new AuthError('cancelled')))
      })
    )
    const button = await screen.findByRole('button', { name: 'Entrar com Google' })
    await userEvent.click(button)
    await userEvent.click(button)
    expect(calls).toBe(2)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('warns when the login is only for development', async () => {
    open(fakeGateway({ isDevelopment: true }))
    expect(await screen.findByText(/Login de desenvolvimento/)).toBeDefined()
  })

  it('has no warning with a real login', async () => {
    open(fakeGateway())
    await screen.findByLabelText('Senha')
    expect(screen.queryByText(/Login de desenvolvimento/)).toBeNull()
  })
})
