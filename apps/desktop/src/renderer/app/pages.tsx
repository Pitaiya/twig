import { useTranslation } from '@twig/i18n'

export function NotFoundPage() {
  const { t } = useTranslation('app')
  return <p className="p-6">{t('notFound')}</p>
}
