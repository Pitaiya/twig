import { useTranslation } from '@twig/i18n'
import { use } from 'react'

import { NotifyContext, type Notify } from './notify-context'

/** Shows a toast. */
export function useNotify(): Notify {
  const notify = use(NotifyContext)
  if (!notify) throw new Error('useNotify needs a NotifyProvider')
  return notify
}

/**
 * A fake door: what is on screen but not built yet says so when used.
 * `key` is one of `shared:soon.*`.
 */
export function useSoon() {
  const notify = useNotify()
  const { t } = useTranslation('shared')
  return (key: string) => notify(t(`soon.${key}`), 'neutral')
}
