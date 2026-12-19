import { useTranslation } from '@twig/i18n'
import { Card, SeedPattern } from '@twig/ui'

import { useId } from 'react'

import { useComingSoon } from '../hooks/coming-soon-context'
import { ComingSoon } from './coming-soon'
import { LoginForm } from './login-form'

/** DESIGN.md › Sign in screen: the form in a card over the seed pattern. */
export function LoginScreen() {
  const { t } = useTranslation('auth')
  const title = useId()
  return (
    <ComingSoon>
      <main className="relative grid min-h-screen place-items-center overflow-x-hidden px-4 py-8">
        <SeedPattern />
        <div className="relative grid w-100 max-w-full gap-6">
          <Card className="p-6" aria-labelledby={title} role="region">
            <h1 id={title} className="sr-only">
              {t('title')}
            </h1>
            <LoginForm />
          </Card>
          <SignUp />
        </div>
      </main>
    </ComingSoon>
  )
}

function SignUp() {
  const { t } = useTranslation('auth')
  const comingSoon = useComingSoon()
  return (
    <p className="text-center text-body text-muted-foreground">
      {t('signUp.question')} {/* TODO: fake door. Build sign up. */}
      <button
        type="button"
        className="cursor-pointer font-bold text-primary-text hover:underline"
        onClick={() => comingSoon(t('soon.signUp'))}
      >
        {t('signUp.action')}
      </button>
    </p>
  )
}
