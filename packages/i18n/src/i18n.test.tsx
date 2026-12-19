import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { createI18n, pickLanguage } from './i18n'
import { LanguageSelect } from './language-select'
import { I18nextProvider, useTranslation } from './react'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

const resources = {
  app: { 'pt-BR': { hello: 'Olá' }, en: { hello: 'Hello' } }
}

describe('pickLanguage', () => {
  it('prefers the stored choice', () => {
    expect(pickLanguage('en', ['pt-BR'])).toBe('en')
  })

  it('follows the system, matching by base language', () => {
    expect(pickLanguage(null, ['pt-PT', 'en-US'])).toBe('pt-BR')
    expect(pickLanguage(null, ['en-GB'])).toBe('en')
    expect(pickLanguage('klingon', ['fr-FR', 'en'])).toBe('en')
  })

  it('falls back to Portuguese', () => {
    expect(pickLanguage(null, ['fr'])).toBe('pt-BR')
    expect(pickLanguage(null, [])).toBe('pt-BR')
  })
})

function Hello() {
  const { t } = useTranslation('app')
  return <p>{t('hello')}</p>
}

describe('createI18n', () => {
  it('translates at once and remembers the chosen language', async () => {
    const i18n = createI18n(resources, { preferred: ['en-US'] })
    render(
      <I18nextProvider i18n={i18n}>
        <Hello />
        <LanguageSelect />
      </I18nextProvider>
    )
    expect(screen.getByText('Hello')).toBeDefined()
    expect(document.documentElement.lang).toBe('en')

    await userEvent.selectOptions(screen.getByRole('combobox'), 'pt-BR')

    expect(screen.getByText('Olá')).toBeDefined()
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(createI18n(resources, { preferred: ['en-US'] }).language).toBe('pt-BR')
  })

  it('follows the system languages when none are given', () => {
    expect(createI18n(resources).language).toBe(pickLanguage(null, navigator.languages))
  })
})
