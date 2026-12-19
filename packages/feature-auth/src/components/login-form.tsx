import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from '@twig/i18n'
import { Alert, BrandIcon, Button, FieldBubble, Input, Reveal, Separator, useShake } from '@twig/ui'
import { Lock, Mail } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useComingSoon } from '../hooks/coming-soon-context'
import { useAuth } from '../hooks/use-auth'
import { AuthError, type AuthFailure } from '../model/gateway'
import { ComingSoon } from './coming-soon'

const email = z.email()
const form = z.object({
  email: z.string().trim().min(1, 'empty').pipe(z.email('invalid')),
  password: z.string().min(1, 'empty')
})
type Form = z.infer<typeof form>

type Failure = AuthFailure | 'unknown'

/** How long typing must pause on a valid e-mail before the password opens. */
const TYPING_PAUSE = 350

/** Keeps the last message while its balloon closes, so the text does not vanish first. */
function useLingering(message: string | undefined) {
  const [last, setLast] = useState(message)
  if (message !== undefined && message !== last) setLast(message)
  return message ?? last
}

/**
 * DESIGN.md › Sign in screen: one form, no steps. The password opens in place
 * as soon as the e-mail looks right; mistakes show in balloons under the field.
 */
export function LoginForm() {
  return (
    <ComingSoon>
      <Form />
    </ComingSoon>
  )
}

function Form() {
  const { t } = useTranslation('auth')
  const { signIn, signInWithGoogle, isDevelopment } = useAuth()
  const comingSoon = useComingSoon()
  const id = useId()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [askingGoogle, setAskingGoogle] = useState(false)
  const [failure, setFailure] = useState<{ code: Failure; from: 'password' | 'google' }>()
  const [emailRow, shakeEmail] = useShake()
  const [passwordRow, shakePassword] = useShake()
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(pause.current), [])

  const {
    register,
    handleSubmit,
    clearErrors,
    setFocus,
    formState: { errors, isSubmitting }
  } = useForm<Form>({
    resolver: zodResolver(form),
    defaultValues: { email: '', password: '' },
    // A balloon closes when the person types again, and stays closed until the next try.
    reValidateMode: 'onSubmit',
    shouldFocusError: false
  })

  const emailField = register('email')
  const passwordField = register('password')

  // The password never jumps around while the e-mail is edited: it opens once
  // the e-mail looks right and closes only if the e-mail is cleared.
  const typedEmail = (typed: string) => {
    clearErrors('email')
    clearTimeout(pause.current)
    const value = typed.trim()
    if (value === '') return setPasswordOpen(false)
    pause.current = setTimeout(() => {
      if (email.safeParse(value).success) setPasswordOpen(true)
    }, TYPING_PAUSE)
  }
  const typedPassword = () => {
    clearErrors('password')
    if (failure?.from === 'password') setFailure(undefined)
  }

  const focusPassword = () => {
    setPasswordOpen(true)
    // The row stops being inert once it renders open.
    setTimeout(() => setFocus('password'), 60)
  }

  const submit = handleSubmit(
    async ({ email, password }) => {
      setFailure(undefined)
      // A password manager may fill the password before it opens: just go on.
      setPasswordOpen(true)
      try {
        await signIn(email, password)
      } catch (error) {
        setFailure({ code: error instanceof AuthError ? error.code : 'unknown', from: 'password' })
        shakePassword()
      }
    },
    (invalid) => {
      setFailure(undefined)
      // A closed password has nothing to say yet.
      if (!passwordOpen) clearErrors('password')
      if (invalid.email) {
        setFocus('email')
        return shakeEmail()
      }
      if (!passwordOpen) return focusPassword()
      setFocus('password')
      shakePassword()
    }
  )

  const google = async () => {
    if (!signInWithGoogle) return
    setFailure(undefined)
    setAskingGoogle(true)
    try {
      await signInWithGoogle()
    } catch (error) {
      const code = error instanceof AuthError ? error.code : 'unknown'
      // Closing the Google window is a choice, not a failure to explain.
      if (code !== 'cancelled') setFailure({ code, from: 'google' })
    } finally {
      setAskingGoogle(false)
    }
  }

  const emailMessage = errors.email && t(`email.${errors.email.message}`)
  const passwordMessage =
    (errors.password && t(`password.${errors.password.message}`)) ||
    (failure?.from === 'password' ? t(`failure.${failure.code}`) : undefined)
  const shownEmail = useLingering(emailMessage)
  const shownPassword = useLingering(passwordMessage)
  const busy = isSubmitting || askingGoogle

  return (
    <div className="grid gap-5">
      {isDevelopment && <Alert>{t('development')}</Alert>}
      <form className="flex flex-col" noValidate onSubmit={(event) => void submit(event)}>
        <div ref={emailRow}>
          <Input
            icon={Mail}
            size="lg"
            type="email"
            autoComplete="username"
            aria-label={t('email.label')}
            placeholder={t('email.placeholder')}
            aria-invalid={emailMessage ? true : undefined}
            aria-describedby={emailMessage ? `${id}-email-error` : undefined}
            {...emailField}
            onChange={(event) => {
              void emailField.onChange(event)
              typedEmail(event.target.value)
            }}
          />
        </div>
        <Reveal open={Boolean(emailMessage)}>
          {shownEmail && <FieldBubble id={`${id}-email-error`}>{shownEmail}</FieldBubble>}
        </Reveal>

        <Reveal open={passwordOpen}>
          <div className="flex flex-col items-start pt-4">
            <div ref={passwordRow} className="w-full">
              <Input
                icon={Lock}
                size="lg"
                type="password"
                autoComplete="current-password"
                aria-label={t('password.label')}
                placeholder={t('password.placeholder')}
                aria-invalid={passwordMessage ? true : undefined}
                aria-describedby={passwordMessage ? `${id}-password-error` : undefined}
                {...passwordField}
                onChange={(event) => {
                  void passwordField.onChange(event)
                  typedPassword()
                }}
              />
            </div>
            <Reveal open={Boolean(passwordMessage)} className="w-full">
              {shownPassword && (
                <FieldBubble id={`${id}-password-error`}>{shownPassword}</FieldBubble>
              )}
            </Reveal>
            {/* TODO: fake door. Build password recovery. */}
            <button
              type="button"
              className="mt-2 cursor-pointer text-body-sm font-bold text-primary-text hover:underline"
              onClick={() => comingSoon(t('soon.reset'))}
            >
              {t('forgot')}
            </button>
          </div>
        </Reveal>

        <Button
          type="submit"
          size="lg"
          className="mt-5 w-full"
          loading={isSubmitting}
          disabled={askingGoogle}
        >
          {t('submit')}
        </Button>
      </form>

      <Separator />

      <div className="grid grid-cols-2 gap-3">
        {/* TODO: fake door. Build sign in with GitHub. */}
        <Button
          variant="secondary"
          size="lg"
          aria-label={t('github')}
          disabled={busy}
          onClick={() => comingSoon(t('soon.github'))}
        >
          <BrandIcon brand="github" />
          GitHub
        </Button>
        {signInWithGoogle ? (
          <Button
            variant="secondary"
            size="lg"
            aria-label={t('google')}
            disabled={isSubmitting}
            loading={askingGoogle}
            onClick={() => void google()}
          >
            {!askingGoogle && <BrandIcon brand="google" />}
            Google
          </Button>
        ) : (
          // TODO: fake door. Offer Google wherever the gateway cannot yet.
          <Button
            variant="secondary"
            size="lg"
            aria-label={t('google')}
            disabled={busy}
            onClick={() => comingSoon(t('soon.google'))}
          >
            <BrandIcon brand="google" />
            Google
          </Button>
        )}
      </div>
      <Reveal open={failure?.from === 'google'}>
        {failure?.from === 'google' && <Alert tone="error">{t(`failure.${failure.code}`)}</Alert>}
      </Reveal>
    </div>
  )
}
