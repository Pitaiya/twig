import { useTranslation } from '@twig/i18n'
import { Alert, Button } from '@twig/ui'

import { useAddRepository } from '../api/use-workspace'

export function OpenRepository({ variant }: { variant?: 'primary' | 'secondary' }) {
  const { t } = useTranslation('workspace')
  const add = useAddRepository()
  return (
    <>
      <Button variant={variant} size="sm" disabled={add.isPending} onClick={() => add.mutate()}>
        {t('open')}
      </Button>
      {add.isError && <Alert tone="error">{t('openFailed')}</Alert>}
    </>
  )
}
