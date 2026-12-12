import { useTranslation } from '@twig/i18n'
import { Button, cn, Dialog } from '@twig/ui'

import { diffLines } from '../model/diff'

export interface ConflictDialogProps {
  /** The body on disk now. */
  theirs: string
  mine: string
  onCancel: () => void
  onTakeDisk: () => void
  onOverwrite: () => void
}

const signs = { same: ' ', removed: '−', added: '+' }

export function ConflictDialog(props: ConflictDialogProps) {
  const { t } = useTranslation('editor')
  return (
    <Dialog
      open
      onOpenChange={(next) => !next && props.onCancel()}
      title={t('conflict.title')}
      description={t('conflict.description')}
    >
      <ul
        aria-label={t('conflict.differences')}
        className="frame max-h-80 min-h-24 overflow-auto rounded-box bg-muted p-2 font-mono text-xs [font-variant-ligatures:none]"
      >
        {diffLines(props.theirs, props.mine).map((line, index) => (
          <li
            key={index}
            className={cn(
              'whitespace-pre-wrap',
              line.kind === 'gap' && 'text-muted-foreground italic',
              line.kind === 'removed' && 'text-destructive',
              line.kind === 'added' && 'bg-accent font-semibold'
            )}
          >
            {line.kind === 'gap'
              ? t('conflict.gap', { count: line.count })
              : `${signs[line.kind]} ${line.text}`}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={props.onCancel}>
          {t('conflict.keep')}
        </Button>
        <Button variant="secondary" onClick={props.onTakeDisk}>
          {t('conflict.takeDisk')}
        </Button>
        <Button variant="danger" onClick={props.onOverwrite}>
          {t('conflict.overwrite')}
        </Button>
      </div>
    </Dialog>
  )
}
