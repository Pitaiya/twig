import { useTranslation } from '@twig/i18n'
import type { ReactNode } from 'react'
import { useState } from 'react'

import { DocumentHeader } from './document-header'
import { VisualSurface } from './visual-surface'

export interface DocumentReaderProps {
  path: string
  /** The text below the frontmatter. */
  body: string
  /** Why the text cannot change here, shown above it. */
  notice: ReactNode
  onClose: () => void
}

/** A document to read only, as one that is not on this machine. */
export function DocumentReader({ path, body, notice, onClose }: DocumentReaderProps) {
  const { t } = useTranslation('editor')
  // What the visual editor cannot show faithfully is shown as it is written.
  const [plain, setPlain] = useState(false)
  return (
    <article className="flex h-full min-h-0 flex-col">
      <DocumentHeader path={path} onClose={onClose} />
      <div className="grid min-h-0 flex-1 content-start gap-3 overflow-auto p-6">
        {notice}
        {plain ? (
          <pre aria-label={t('readOnlyLabel')} className="font-mono text-sm whitespace-pre-wrap">
            {body}
          </pre>
        ) : (
          <VisualSurface
            body={body}
            label={t('readOnlyLabel')}
            readOnly
            onSession={() => undefined}
            onChange={() => undefined}
            onUnavailable={() => setPlain(true)}
          />
        )}
      </div>
    </article>
  )
}
