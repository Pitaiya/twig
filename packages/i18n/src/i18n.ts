import { createInstance, type i18n as I18n } from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const languages = ['pt-BR', 'en'] as const
export type Language = (typeof languages)[number]

/** For each namespace (one per feature), the texts of every language. */
export type Resources = Record<string, Record<Language, object>>

const storageKey = 'twig.language'
const fallback: Language = 'pt-BR'

const isLanguage = (value: unknown): value is Language => languages.includes(value as Language)

/** The stored choice, or the first system language we speak. */
export function pickLanguage(stored: string | null, preferred: readonly string[]): Language {
  if (isLanguage(stored)) return stored
  for (const wanted of preferred) {
    const base = wanted.split('-')[0]
    const match = languages.find((language) => language.split('-')[0] === base)
    if (match) return match
  }
  return fallback
}

export interface I18nOptions {
  preferred?: readonly string[]
}

export function createI18n(resources: Resources, options: I18nOptions = {}): I18n {
  const all: Resources = { i18n: { 'pt-BR': ptBR, en }, ...resources }
  const byLanguage = Object.fromEntries(
    languages.map((language) => [
      language,
      Object.fromEntries(Object.entries(all).map(([name, texts]) => [name, texts[language]]))
    ])
  )

  const instance = createInstance()
  const apply = (language: string) => {
    document.documentElement.lang = language
  }
  instance.on('languageChanged', apply)
  void instance.use(initReactI18next).init({
    resources: byLanguage,
    lng: pickLanguage(localStorage.getItem(storageKey), options.preferred ?? navigator.languages),
    fallbackLng: fallback,
    initAsync: false,
    interpolation: { escapeValue: false }
  })
  apply(instance.language)
  instance.on('languageChanged', (language) => localStorage.setItem(storageKey, language))
  return instance
}
