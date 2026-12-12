import { useTranslation } from '@twig/i18n'
import { Alert } from '@twig/ui'

import { DocumentReader } from '../features/editor'
import { shortCommit, useOrganizationDocument } from '../features/organization'

/** A document of the organization: read here, edited only in a local copy. */
export function OrganizationDocument({
  organization,
  id,
  onClose
}: {
  organization: string
  id: string
  onClose: () => void
}) {
  const { t } = useTranslation('app')
  const document = useOrganizationDocument(organization, id)
  if (!document.data) {
    return (
      <div className="grid gap-3 p-6">
        {document.isPending ? (
          <p role="status">{t('remote.loading')}</p>
        ) : (
          <Alert tone="error">{t('remote.documentFailed')}</Alert>
        )}
      </div>
    )
  }
  const { path, body, repository, commit } = document.data
  return (
    <DocumentReader
      key={`${id} ${commit}`}
      path={`${repository}/${path}`}
      body={body}
      onClose={onClose}
      notice={<Alert>{t('remote.readOnly', { repository, commit: shortCommit(commit) })}</Alert>}
    />
  )
}
