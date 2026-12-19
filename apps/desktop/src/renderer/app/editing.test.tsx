// @vitest-environment jsdom
import { createMemoryHistory } from '@tanstack/react-router'
import { createDevGateway } from '@twig/feature-auth'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { DesktopApi, SaveResult } from '../../shared/api'
import { App } from './app'
import { fakeDesktop, sources } from './fake-desktop'

// Nobody is signed in: local repositories need no account.
beforeEach(() => localStorage.setItem('twig.language', 'pt-BR'))
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

const refunds = 'pay:refunds'

/** Opens the document of the refunds in source mode. */
async function editSource(desktop = fakeDesktop()) {
  window.twig = desktop
  const history = createMemoryHistory({ initialEntries: ['/?service=pay&doc=pay%3Arefunds'] })
  render(<App gateway={createDevGateway()} history={history} />)
  await userEvent.click(await screen.findByRole('button', { name: 'Modo texto' }))
  const text = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Código Markdown' })
  return { desktop, history, text }
}

const unsaved = () => screen.queryByText('Alterações não salvas')
const saveButton = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar' })
const dialog = async (name: string) => within(await screen.findByRole('dialog', { name }))
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const refocus = () => {
  window.dispatchEvent(new Event('blur'))
  window.dispatchEvent(new Event('focus'))
}
const original = sources[0]?.documents[1]?.text ?? ''

describe('editing a document', () => {
  it('shows the body without the metadata, with nothing to save', async () => {
    const { text } = await editSource()
    expect(text.value).toBe('\nDevolve.\n')
    expect(unsaved()).toBeNull()
    expect(saveButton().disabled).toBe(true)
  })

  it('saves with Ctrl+S, leaving the metadata as it was', async () => {
    const { desktop, text } = await editSource()
    await userEvent.type(text, 'Em 7 dias.')
    expect(unsaved()).not.toBeNull()

    await userEvent.keyboard('{Control>}s{/Control}')

    expect(await screen.findByText('Salvo')).toBeDefined()
    expect(desktop.textOf(refunds)).toBe(`${original}Em 7 dias.`)
    expect(unsaved()).toBeNull()
    expect(text.value).toBe('\nDevolve.\nEm 7 dias.')
  })

  it('saves again from what it saved', async () => {
    const { desktop, text } = await editSource()
    await userEvent.type(text, 'a')
    await userEvent.click(saveButton())
    await screen.findByText('Salvo')
    await userEvent.type(text, 'b')
    await userEvent.click(saveButton())

    await waitFor(() => expect(desktop.textOf(refunds)).toBe(`${original}ab`))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the edit when it changes mode', async () => {
    const { text } = await editSource()
    await userEvent.type(text, 'Mais.')

    await press('Modo visual')
    expect(await screen.findByText(/Mais\./)).toBeDefined()
    expect(unsaved()).not.toBeNull()

    await press('Modo texto')
    expect(
      screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Código Markdown' }).value
    ).toBe('\nDevolve.\nMais.')
  })

  describe('when the file changed on disk', () => {
    async function conflict() {
      const edit = await editSource()
      await userEvent.type(edit.text, 'Minha.')
      edit.desktop.changeOnDisk(refunds, (text) => text.replace('Devolve.', 'Deles.'))
      await userEvent.click(saveButton())
      return { ...edit, asked: await dialog('O arquivo mudou no disco') }
    }

    it('shows the differences instead of overwriting', async () => {
      const { desktop, asked } = await conflict()
      const differences = asked.getByRole('list', { name: 'Diferenças' }).textContent
      expect(differences).toContain('− Deles.')
      expect(differences).toContain('+ Devolve.')
      expect(differences).toContain('+ Minha.')

      await userEvent.click(asked.getByRole('button', { name: 'Voltar a editar' }))
      expect(desktop.textOf(refunds)).toContain('Deles.')
      expect(desktop.textOf(refunds)).not.toContain('Minha.')
      expect(unsaved()).not.toBeNull()
    })

    it('can take the version on disk', async () => {
      const { asked } = await conflict()
      await userEvent.click(
        asked.getByRole('button', { name: 'Descartar as minhas e abrir a do disco' })
      )
      await waitFor(() =>
        expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('\nDeles.\n')
      )
      expect(unsaved()).toBeNull()
    })

    it('writes over it only when asked to', async () => {
      const { desktop, asked } = await conflict()
      await userEvent.click(asked.getByRole('button', { name: 'Gravar a minha por cima' }))
      await waitFor(() => expect(desktop.textOf(refunds)).toBe(`${original}Minha.`))
      expect(await screen.findByText('Salvo')).toBeDefined()
    })
  })

  it('reloads a document that changed while untouched', async () => {
    const { desktop } = await editSource()
    desktop.changeOnDisk(refunds, (text) => text.replace('Devolve.', 'Deles.'))
    refocus()
    await waitFor(() =>
      expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('\nDeles.\n')
    )
  })

  it('warns about a change on disk without losing an edit', async () => {
    const { desktop, text } = await editSource()
    await userEvent.type(text, 'Minha.')
    desktop.changeOnDisk(refunds, (current) => current.replace('Devolve.', 'Deles.'))
    refocus()
    expect(await screen.findByText(/O arquivo mudou no disco desde que foi aberto/)).toBeDefined()
    expect(text.value).toBe('\nDevolve.\nMinha.')
  })

  it('takes the change on disk once the edit is undone', async () => {
    const { desktop, text } = await editSource()
    await userEvent.type(text, 'x')
    desktop.changeOnDisk(refunds, (current) => current.replace('Devolve.', 'Deles.'))
    refocus()
    await screen.findByText(/O arquivo mudou no disco desde que foi aberto/)

    await userEvent.type(text, '{Backspace}')

    await waitFor(() =>
      expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('\nDeles.\n')
    )
    expect(screen.queryByText(/O arquivo mudou no disco desde que foi aberto/)).toBeNull()
  })

  it('does not let a block of Pitaiya be changed', async () => {
    const block = '<!-- pitaiya:begin a -->\n\nGerado.\n\n<!-- pitaiya:end a -->\n'
    const desktop = fakeDesktop()
    desktop.changeOnDisk(refunds, (text) => text + block)
    const { text } = await editSource(desktop)
    await userEvent.clear(text)
    await userEvent.type(text, 'Sem o bloco.')
    await userEvent.click(saveButton())

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      expect.stringContaining('mantido pela Pitaiya')
    )
    expect(desktop.textOf(refunds)).toContain('Gerado.')
  })

  it.each<[string, () => Promise<SaveResult>, string]>([
    [
      'a read-only file',
      async () => ({ status: 'failed', reason: 'unwritable' }),
      'Não foi possível gravar o arquivo (somente leitura ou em uso).'
    ],
    [
      'a missing file',
      async () => ({ status: 'failed', reason: 'missing' }),
      'O arquivo não está mais disponível. Nada foi gravado.'
    ],
    ['a failure', () => Promise.reject(new Error('ipc')), 'Não foi possível salvar.']
  ])('says why it did not save: %s', async (_name, saveDocument, message) => {
    const desktop = fakeDesktop()
    const api: DesktopApi = { ...desktop, saveDocument }
    const { text } = await editSource(api as typeof desktop)
    await userEvent.type(text, 'x')
    await userEvent.click(saveButton())
    expect(await screen.findByText(message)).toBeDefined()
    expect(unsaved()).not.toBeNull()
  })
})

describe('leaving an unsaved document', () => {
  const question = 'Descartar alterações?'

  it('asks before going back to the graph', async () => {
    const { history, text, desktop } = await editSource()
    await userEvent.type(text, 'x')

    await press('Voltar ao grafo')
    await userEvent.click(
      (await dialog(question)).getByRole('button', { name: 'Continuar editando' })
    )
    expect(history.location.search).toContain('doc=')
    expect(text.value).toBe('\nDevolve.\nx')

    await press('Voltar ao grafo')
    await userEvent.click((await dialog(question)).getByRole('button', { name: 'Descartar' }))
    await waitFor(() => expect(history.location.search).not.toContain('doc='))
    expect(desktop.textOf(refunds)).toBe(original)
  })

  it('does not ask when the view only changes around it', async () => {
    const { history, text } = await editSource()
    await userEvent.type(text, 'x')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'pay')
    await waitFor(() => expect(history.location.search).toContain('q=pay'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps an edit while signing out, which closes nothing', async () => {
    await createDevGateway().signIn('ana@pitaiya.dev', 'segredo')
    const { text } = await editSource()
    await userEvent.type(text, 'x')

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(text.value).toBe('\nDevolve.\nx')
  })

  it('holds the window open until the person decides', async () => {
    const close = vi.spyOn(window, 'close').mockImplementation(() => undefined)
    const { text } = await editSource()
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(leave()).toBe(false)

    await userEvent.type(text, 'x')
    expect(leave()).toBe(true)
    await userEvent.click((await dialog(question)).getByRole('button', { name: 'Descartar' }))

    await waitFor(() => expect(close).toHaveBeenCalled())
    expect(leave()).toBe(false)
  })
})
