import { LoginForm, useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import { Button, Dialog } from '@twig/ui'
import { useState } from 'react'

/** The optional account: who is signed in, or the way to sign in. */
export function Account() {
  const { session } = useAuth()
  return session ? <SignedIn email={session.user.email} /> : <SignIn />
}

function SignedIn({ email }: { email: string }) {
  const { t } = useTranslation('auth')
  const { signOut } = useAuth()
  return (
    <>
      <span className="text-sm text-muted-foreground">{email}</span>
      {/* Signing out closes nothing: an edit under way stays where it is. */}
      <Button variant="secondary" size="sm" onClick={() => void signOut()}>
        {t('signOut')}
      </Button>
    </>
  )
}

// The question lives only while nobody is signed in, so it never comes back by itself.
function SignIn() {
  const { t } = useTranslation(['app', 'auth'])
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setAsking(true)}>
        {t('auth:submit')}
      </Button>
      <Dialog
        open={asking}
        onOpenChange={setAsking}
        title={t('account.title')}
        description={t('account.description')}
      >
        <LoginForm />
      </Dialog>
    </>
  )
}
