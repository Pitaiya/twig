// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeApis, openApp, signIn } from './test-support'

const ana = 'ana@pitaiya.dev'
const title = 'Configurações'

beforeEach(() => {
  localStorage.setItem('twig.language', 'pt-BR')
  fakeApis()
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('settings', () => {
  it('shows the profile of the person, whose e-mail does not change here', async () => {
    openApp('/settings')
    await signIn(ana, title)
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).readOnly).toBe(true)
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Ana')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Salvar o nome ainda não está pronto.')).toBeDefined()
  })

  it('keeps the language, the date format and the e-mails the person chose', async () => {
    const history = openApp('/settings?tab=preferences')
    await signIn(ana, title)
    await userEvent.click(screen.getByLabelText(/Numérica/))
    expect(localStorage.getItem(`twig:dateFormat:${ana}`)).toBe('"numeric"')
    expect((screen.getByRole('radio', { name: /Claro/ }) as HTMLInputElement).disabled).toBe(true)

    await userEvent.click(screen.getByRole('tab', { name: 'Notificações' }))
    await vi.waitFor(() => expect(history.location.search).toBe('?tab=notifications'))
    expect(screen.getByText(/Os e-mails ainda não são enviados/)).toBeDefined()
    const weekly = screen.getByRole('switch', { name: /Resumo semanal/ })
    expect(weekly.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(weekly)
    expect(JSON.parse(localStorage.getItem(`twig:notifications:${ana}`) ?? '{}').weekly).toBe(true)

    await userEvent.click(screen.getByRole('tab', { name: 'Preferências' }))
    await userEvent.selectOptions(screen.getByLabelText('Idioma'), 'en')
    expect(await screen.findByRole('heading', { name: 'Settings', level: 1 })).toBeDefined()
  })

  it('asks for the e-mail before deleting the account, which is not built yet', async () => {
    openApp('/settings?tab=privacy')
    await signIn(ana, title)
    expect(screen.getByText('Este navegador')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Excluir conta' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Excluir sua conta?' }))
    const remove = dialog.getByRole('button', { name: 'Excluir minha conta' }) as HTMLButtonElement
    expect(remove.disabled).toBe(true)
    await userEvent.type(
      dialog.getByLabelText('Digite seu e-mail para confirmar'),
      'ANA@pitaiya.dev'
    )
    await userEvent.click(remove)
    expect(await screen.findByText('Excluir a conta ainda não está pronto.')).toBeDefined()
  })
})
