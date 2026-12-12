import type { Criticality } from '@twig/knowledge'
import { useTranslation } from '@twig/i18n'
import { Badge } from '@twig/ui'

export function CriticalityBadge({ level, present }: { level?: Criticality; present: boolean }) {
  const { t } = useTranslation('graph')
  if (!present) return <Badge className="self-start">{t('missing')}</Badge>
  return level ? (
    <Badge className="self-start" tone={level}>
      {t(`criticality.${level}`)}
    </Badge>
  ) : null
}
