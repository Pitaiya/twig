import { Select } from '@twig/ui'
import { useTranslation } from 'react-i18next'

import { languages } from './i18n'

// Each language is written in itself, so it can be found from any other.
const names = { 'pt-BR': 'Português', en: 'English' }

export function LanguageSelect() {
  const { t, i18n } = useTranslation('i18n')
  return (
    <Select
      aria-label={t('language')}
      value={i18n.language}
      onChange={(event) => void i18n.changeLanguage(event.target.value)}
    >
      {languages.map((language) => (
        <option key={language} value={language} lang={language}>
          {names[language]}
        </option>
      ))}
    </Select>
  )
}
