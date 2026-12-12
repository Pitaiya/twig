import { useTranslation } from '@twig/i18n'
import { Alert } from '@twig/ui'

import { useDocument } from '../api/use-document'
import { DocumentEditor } from './document-editor'
import { DocumentHeader } from './document-header'

export function DocumentView({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useTranslation('editor')
  const document = useDocument(id)

  // Once open it stays: a later read that fails must not take an edit with it.
  if (document.data) {
    return <DocumentEditor key={id} content={document.data} onClose={onClose} />
  }
  return (
    <article className="flex h-full min-h-0 flex-col">
      <DocumentHeader onClose={onClose} />
      <div className="p-6">
        {document.isPending ? (
          <p role="status">{t('loading')}</p>
        ) : (
          <Alert tone="error">{t('failed')}</Alert>
        )}
      </div>
    </article>
  )
}
