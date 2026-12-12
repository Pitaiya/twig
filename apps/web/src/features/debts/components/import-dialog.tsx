import { useTranslation } from '@twig/i18n'
import { Button, Dialog } from '@twig/ui'
import { Download, FileSpreadsheet } from 'lucide-react'

import { useSoon } from '../../../shared/notify'

/** Importing a spreadsheet: the way in is drawn; reading the file is not built yet. */
export function ImportDialog({
  open,
  onOpenChange
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('debts')
  const shared = useTranslation('shared').t
  const soon = useSoon()
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('import.title')}
      description={t('import.description')}
      closeLabel={shared('close')}
    >
      <div
        className="grid justify-items-center gap-3 rounded-box border-(length:--stroke) border-dashed border-input bg-card px-6 py-8 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          soon('import')
        }}
      >
        <FileSpreadsheet aria-hidden strokeWidth={2.25} className="size-10 text-muted-foreground" />
        <strong className="text-label font-extrabold">{t('import.drop')}</strong>
        <span className="text-body-sm text-muted-foreground">{t('import.or')}</span>
        <Button variant="secondary" onClick={() => soon('import')}>
          {t('import.choose')}
        </Button>
        <span className="text-body-sm text-muted-foreground">{t('import.formats')}</span>
      </div>
      <div className="grid gap-1">
        <strong className="text-label font-bold">{t('import.columns')}</strong>
        <span className="text-body-sm text-muted-foreground">{t('import.columnsList')}</span>
      </div>
      <div>
        <Button variant="ghost" size="sm" onClick={() => soon('import')}>
          <Download aria-hidden strokeWidth={2.25} />
          {t('import.template')}
        </Button>
      </div>
    </Dialog>
  )
}
