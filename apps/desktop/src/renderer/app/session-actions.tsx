import { useAuth } from '@twig/feature-auth'
import { LanguageSelect } from '@twig/i18n'

import { Account } from './account'

export function SessionActions() {
  const { status } = useAuth()
  return (
    <>
      <LanguageSelect />
      {status !== 'loading' && <Account />}
    </>
  )
}
