import { useTranslation } from '@twig/i18n'
import { Alert, Button, Dialog, Textarea } from '@twig/ui'
import { useEffect, useEffectEvent } from 'react'

import type { DocumentContent } from '../../../../shared/api'
import { useDocumentDraft } from '../hooks/use-document-draft'
import { ConflictDialog } from './conflict-dialog'
import { DocumentHeader } from './document-header'
import { VisualSurface } from './visual-surface'

export function DocumentEditor({
  content,
  onClose
}: {
  content: DocumentContent
  onClose: () => void
}) {
  const { t } = useTranslation('editor')
  const editor = useDocumentDraft(content)
  const { draft, question } = editor

  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 's') return
    event.preventDefault()
    if (!question) void editor.save()
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => shortcut(event)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])

  return (
    <article className="flex h-full min-h-0 flex-col">
      <DocumentHeader path={content.path} onClose={onClose}>
        <span role="status" className="text-sm whitespace-nowrap text-muted-foreground">
          {editor.saving ? t('saving') : editor.dirty ? t('unsaved') : editor.saved && t('saved')}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={editor.saving || draft.textOnly}
          onClick={draft.mode === 'visual' ? editor.showSource : editor.showVisual}
        >
          {t(draft.mode === 'visual' ? 'toSource' : 'toVisual')}
        </Button>
        <Button
          size="sm"
          disabled={!editor.dirty || editor.saving}
          onClick={() => void editor.save()}
        >
          {t('save')}
        </Button>
      </DocumentHeader>
      <div className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto grid max-w-3xl gap-4 p-6">
          {editor.problem && <Alert tone="error">{t(`problem.${editor.problem}`)}</Alert>}
          {editor.stale && <Alert>{t('changedOnDisk')}</Alert>}
          {draft.textOnly && <Alert>{t('textOnly')}</Alert>}
          <details className="text-sm text-muted-foreground">
            <summary className="cursor-pointer">{t('metadata')}</summary>
            <pre className="mt-2 overflow-x-auto font-mono text-xs">{draft.disk.header}</pre>
          </details>
          {draft.mode === 'visual' ? (
            <VisualSurface
              key={draft.surface}
              body={draft.body}
              label={t('text')}
              onSession={editor.attach}
              onChange={editor.edited}
              onUnavailable={editor.visualUnavailable}
            />
          ) : (
            <Textarea
              aria-label={t('source')}
              className="min-h-[60vh] resize-y font-mono [font-variant-ligatures:none]"
              spellCheck={false}
              value={draft.text}
              onChange={(event) => editor.type(event.target.value)}
            />
          )}
        </div>
      </div>

      {question?.kind === 'conflict' && (
        <ConflictDialog
          theirs={question.theirs.body}
          mine={question.mine}
          onCancel={editor.dismiss}
          onTakeDisk={() => editor.takeDisk(question.theirs)}
          onOverwrite={() => {
            editor.dismiss()
            void editor.save(question.theirs.version)
          }}
        />
      )}
      {question?.kind === 'inexact' && (
        <Dialog
          open
          onOpenChange={(next) => !next && editor.dismiss()}
          title={t('inexact.title')}
          description={t('inexact.description')}
        >
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={editor.showSource}>
              {t('inexact.review')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                editor.dismiss()
                void editor.save(question.version, true)
              }}
            >
              {t('inexact.anyway')}
            </Button>
          </div>
        </Dialog>
      )}
    </article>
  )
}
