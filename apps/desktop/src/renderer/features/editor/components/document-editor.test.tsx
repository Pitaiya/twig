// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createI18n, I18nextProvider } from '@twig/i18n'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { editorResources } from '..'
import { DocumentEditor } from './document-editor'
import { UnsavedProvider } from './unsaved-provider'

vi.mock('./visual-session', () => ({ openVisual: async () => null }))
afterEach(cleanup)

it('opens as source what the visual editor cannot show', async () => {
  localStorage.setItem('twig.language', 'pt-BR')
  const content = { id: 'pay:a', path: 'docs/a.md', header: '', body: 'a\r\nb\r\n', version: '1' }
  render(
    <I18nextProvider i18n={createI18n(editorResources)}>
      <QueryClientProvider client={new QueryClient()}>
        <UnsavedProvider>
          <DocumentEditor content={content} onClose={() => undefined} />
        </UnsavedProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )

  expect(await screen.findByText('Este documento só pode ser editado em modo texto.')).toBeDefined()
  expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('a\nb\n')
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Modo visual' }).disabled).toBe(true)
  expect(screen.queryByText('Alterações não salvas')).toBeNull()
})
