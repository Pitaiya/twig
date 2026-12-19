import type { Debt } from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import {
  Button,
  Count,
  Dialog,
  DialogActions,
  EmptyState,
  Input,
  Select,
  Tabs,
  TabsList,
  TabsTrigger,
  Kbd
} from '@twig/ui'
import {
  Box,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Download,
  FileSpreadsheet,
  Plus,
  SearchX,
  ShieldCheck,
  Sprout,
  SquareKanban,
  Trash2,
  X
} from 'lucide-react'
import { useContext, useEffect, useState } from 'react'

import { Failure, LoadError, Unconfigured } from '../../../shared/failure'
import { useNotify, useSoon } from '../../../shared/notify'
import { Page } from '../../../shared/page'
import { readDateFormat } from '../../../shared/date-format'
import { DebtsContext } from '../api/context'
import { useBulk, useDebts, useKnownServices, useSummary, useUpdateDebt } from '../api/debts'
import { isManual, localDate, severities } from '../model/debt'
import {
  filtered,
  shownStatus,
  statusFilters,
  type DebtSearch,
  type StatusFilter
} from '../model/search'
import { kinds, toCsv } from '../model/view'
import { DebtDialog } from './debt-dialog'
import { DebtsSkeleton, DebtsTable, type RowActions } from './debts-table'
import { ImportDialog } from './import-dialog'
import { NewDebtDialog } from './new-debt'

export interface DebtsPageProps {
  organization: string
  search: DebtSearch
  onSearch: (search: DebtSearch) => void
}

const icon = { 'aria-hidden': true, strokeWidth: 2.25 } as const

function useToday() {
  const [today] = useState(() => localDate(new Date()))
  return today
}

/** "18 abertos · 2 vencidos", once the counts arrive. */
function Summary({ organization }: { organization: string }) {
  const { t } = useTranslation('debts')
  const summary = useSummary(organization).data
  if (!summary) return null
  const { open, overdue } = summary
  return <>{overdue ? t('summary', { open, overdue }) : t('summaryOpen', { open })}</>
}

function Toolbar({ organization, search, onSearch }: DebtsPageProps) {
  const { t } = useTranslation('debts')
  const summary = useSummary(organization).data
  const [service, setService] = useState(search.service ?? '')
  const set = (next: Partial<DebtSearch>) => onSearch({ ...search, ...next })
  const applyService = () => {
    const typed = service.trim().toLowerCase()
    if (typed === (search.service ?? '')) return
    set({ service: /^[a-z][a-z0-9-]*$/.test(typed) ? typed : undefined })
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs
        className="max-w-full"
        value={shownStatus(search)}
        onValueChange={(value) => set({ status: value as StatusFilter })}
      >
        <TabsList aria-label={t('field.status')}>
          {statusFilters.map((status) => (
            <TabsTrigger key={status} value={status}>
              {t(`filters.status.${status}`)}
              {status === 'open' && summary && <Count>{summary.open}</Count>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <form
        role="search"
        aria-label={t('filters.label')}
        className="flex flex-wrap gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:[&>*:last-child]:col-span-2"
        onSubmit={(event) => {
          event.preventDefault()
          applyService()
        }}
      >
        <Select
          aria-label={t('kind.label')}
          value={search.kind ?? ''}
          onChange={(event) =>
            set({ kind: (event.target.value || undefined) as DebtSearch['kind'] })
          }
        >
          <option value="">{t('kind.any')}</option>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {t(`kind.${kind}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('field.severity')}
          value={search.severity ?? ''}
          onChange={(event) =>
            set({ severity: (event.target.value || undefined) as DebtSearch['severity'] })
          }
        >
          <option value="">{t('anySeverity')}</option>
          {[...severities].reverse().map((severity) => (
            <option key={severity} value={severity}>
              {t(`severity.${severity}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('field.origin')}
          value={search.origin ?? ''}
          onChange={(event) =>
            set({ origin: (event.target.value || undefined) as DebtSearch['origin'] })
          }
        >
          <option value="">{t('anyOrigin')}</option>
          <option value="scan">{t('origin.scan')}</option>
          <option value="manual">{t('origin.manual')}</option>
        </Select>
        <Input
          icon={Box}
          aria-label={t('field.service')}
          placeholder={t('servicePlaceholder')}
          value={service}
          onChange={(event) => setService(event.target.value)}
          onBlur={applyService}
          className="w-48 max-sm:w-full"
        />
      </form>
    </div>
  )
}

/** Downloads text as a file, made here in the browser. */
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}

function BulkBar({
  organization,
  chosen,
  onClear,
  onDelete
}: {
  organization: string
  chosen: Debt[]
  onClear: () => void
  onDelete: (debts: Debt[]) => void
}) {
  const { t } = useTranslation('debts')
  const notify = useNotify()
  const soon = useSoon()
  const today = useToday()
  const change = useBulk(organization)

  const run = (targets: Debt[], action: 'accept' | 'resolve', done: string) => {
    if (targets.length === 0) return notify(t('bulk.nothing'), 'neutral')
    change.mutate(
      { ids: targets.map((debt) => debt.id), action },
      {
        onSuccess: (result) => {
          onClear()
          const message = t(done, { count: result.changed.length })
          const skipped = result.skipped.length
          notify(skipped ? `${message} ${t('bulk.skipped', { count: skipped })}` : message)
        }
      }
    )
  }

  return (
    <div
      role="region"
      aria-label={t('bulk.label')}
      className="frame lip flex flex-wrap items-center gap-1 rounded-control border-primary-text bg-card px-3 py-2 [--lip-color:var(--primary-lip)]"
    >
      <strong className="mr-2 text-label font-extrabold">
        {t('bulk.count', { count: chosen.length })}
      </strong>
      <Button variant="ghost" size="sm" onClick={() => soon('kanban')}>
        <SquareKanban {...icon} />
        {t('bulk.kanban')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={change.isPending}
        onClick={() =>
          run(
            chosen.filter((debt) => debt.status === 'open'),
            'accept',
            'bulk.accepted'
          )
        }
      >
        <ShieldCheck {...icon} />
        {t('bulk.accept')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={change.isPending}
        onClick={() =>
          run(
            chosen.filter((debt) => debt.status !== 'resolved'),
            'resolve',
            'bulk.resolved'
          )
        }
      >
        <CircleCheck {...icon} />
        {t('bulk.resolve')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          download(`debitos-${organization}-${today}.csv`, toCsv(chosen))
          notify(t('bulk.exported', { count: chosen.length }))
        }}
      >
        <Download {...icon} />
        {t('bulk.export')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive"
        onClick={() => onDelete(chosen)}
      >
        <Trash2 {...icon} />
        {t('bulk.delete')}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="ml-auto"
        aria-label={t('bulk.clear')}
        onClick={onClear}
      >
        <X {...icon} />
      </Button>
      <Failure error={change.error} known={{ 409: t('edit.conflict') }} />
    </div>
  )
}

function DeleteDialog({
  organization,
  debts,
  onClose,
  onDeleted
}: {
  organization: string
  debts: Debt[] | null
  onClose: () => void
  onDeleted: () => void
}) {
  const { t } = useTranslation('debts')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const remove = useBulk(organization)
  const manual = (debts ?? []).filter(isManual)
  const skipped = (debts?.length ?? 0) - manual.length
  return (
    <Dialog
      open={debts !== null}
      onOpenChange={(open) => !open && onClose()}
      title={t('deleteTitle', { count: manual.length })}
      description={t('deleteDescription')}
    >
      {skipped > 0 && (
        <p className="text-body-sm text-muted-foreground">
          {t('bulk.skipped', { count: skipped })}
        </p>
      )}
      <Failure error={remove.error} known={{ 409: t('edit.conflict') }} />
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          {shared('cancel')}
        </Button>
        <Button
          variant="danger"
          disabled={manual.length === 0}
          loading={remove.isPending}
          onClick={() =>
            remove.mutate(
              { ids: manual.map((debt) => debt.id), action: 'delete' },
              {
                onSuccess: (result) => {
                  onDeleted()
                  onClose()
                  notify(t('bulk.deleted', { count: result.deleted?.length ?? 0 }))
                }
              }
            )
          }
        >
          {t('menu.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function DebtList({ organization, search, onSearch }: DebtsPageProps) {
  const { t } = useTranslation('debts')
  const notify = useNotify()
  const soon = useSoon()
  const today = useToday()
  const email = useAuth().session?.user.email ?? ''
  const [format] = useState(() => readDateFormat(email))
  const debts = useDebts(organization, search)
  const update = useUpdateDebt(organization)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [opened, setOpened] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Debt[] | null>(null)

  if (debts.isPending) return <DebtsSkeleton />
  if (debts.isError) {
    return <LoadError error={debts.error} what="debts" onRetry={() => void debts.refetch()} />
  }

  const pages = debts.data.pages
  const loaded = pages.flatMap((one) => one.debts)
  const current = Math.min(page, pages.length - 1)
  const rows = pages[current]?.debts ?? []
  const hasNext = current < pages.length - 1 || debts.hasNextPage
  const chosen = loaded.filter((debt) => selected.has(debt.id))
  const openedDebt = loaded.find((debt) => debt.id === opened)
  const clear = () => setSelected(new Set())

  const statusMessages = { open: 'reopened', accepted: 'accepted', resolved: 'resolved' } as const
  const actions: RowActions = {
    open: (debt) => setOpened(debt.id),
    setStatus: (debt, status) =>
      update.mutate(
        { debt: debt.id, body: { status } },
        { onSuccess: () => notify(t(statusMessages[status])) }
      ),
    remove: (debt) => setDeleting([debt]),
    soon
  }

  let content
  if (rows.length === 0 && current === 0 && !hasNext) {
    content = filtered(search) ? (
      <EmptyState
        framed
        size="section"
        icon={SearchX}
        title={t('emptyFiltered.title')}
        description={t('emptyFiltered.description')}
        action={
          <Button variant="secondary" onClick={() => onSearch({ status: search.status })}>
            {t('emptyFiltered.action')}
          </Button>
        }
      />
    ) : shownStatus(search) === 'all' || shownStatus(search) === 'open' ? (
      <EmptyState
        framed
        size="section"
        icon={Sprout}
        title={t('emptyAll.title')}
        description={t('emptyAll.description')}
      />
    ) : (
      <EmptyState
        framed
        size="section"
        icon={SearchX}
        title={t('emptyStatus.title')}
        description={t('emptyStatus.description')}
      />
    )
  } else {
    content = (
      <>
        <DebtsTable
          debts={rows}
          selected={selected}
          onSelect={(ids, on) =>
            setSelected((before) => {
              const next = new Set(before)
              for (const id of ids) {
                if (on) next.add(id)
                else next.delete(id)
              }
              return next
            })
          }
          today={today}
          format={format}
          actions={actions}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 text-body-sm text-muted-foreground">
          <span>{t('showing', { count: rows.length })}</span>
          {(current > 0 || hasNext) && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label={t('previous')}
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft {...icon} />
              </Button>
              <span>{t('page', { page: current + 1 })}</span>
              <Button
                variant="secondary"
                size="icon-sm"
                aria-label={t('next')}
                disabled={!hasNext}
                loading={debts.isFetchingNextPage}
                onClick={() => {
                  if (current + 1 < pages.length) return setPage(current + 1)
                  void debts.fetchNextPage().then(() => setPage(current + 1))
                }}
              >
                <ChevronRight {...icon} />
              </Button>
            </div>
          )}
        </div>
      </>
    )
  }

  return (
    <>
      {chosen.length > 0 && (
        <BulkBar
          organization={organization}
          chosen={chosen}
          onClear={clear}
          onDelete={setDeleting}
        />
      )}
      <Failure error={update.error} known={{ 409: t('edit.conflict') }} />
      {content}
      {openedDebt && (
        <DebtDialog
          debt={openedDebt}
          organization={organization}
          open
          onClose={() => setOpened(null)}
        />
      )}
      <DeleteDialog
        organization={organization}
        debts={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={clear}
      />
    </>
  )
}

/** The debts of one organization, as a table, with the filters of the address. */
export function DebtsPage(props: DebtsPageProps) {
  const { t } = useTranslation('debts')
  const client = useContext(DebtsContext)
  const [creating, setCreating] = useState(false)
  const [importing, setImporting] = useState(false)
  const { organization, search } = props
  const services = useKnownServices(organization)

  // C opens a new debt, unless the person is typing or a dialog is open.
  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key.toLowerCase() !== 'c' || event.ctrlKey || event.metaKey || event.altKey) return
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (document.querySelector('[role="dialog"], [role="menu"]')) return
      event.preventDefault()
      setCreating(true)
    }
    document.addEventListener('keydown', open)
    return () => document.removeEventListener('keydown', open)
  }, [])

  if (!client) {
    return (
      <Page title={t('title')}>
        <Unconfigured service="ms-debt-manager" what="debts" />
      </Page>
    )
  }
  return (
    <Page
      title={t('title')}
      subtitle={<Summary organization={organization} />}
      actions={
        <>
          <Button variant="secondary" onClick={() => setImporting(true)}>
            <FileSpreadsheet {...icon} />
            <span className="sm:hidden">{t('import.open')}</span>
            <span className="max-sm:hidden">{t('import.openLong')}</span>
          </Button>
          <Button onClick={() => setCreating(true)} aria-keyshortcuts="C">
            <Plus {...icon} />
            {t('create.open')}
            <Kbd className="max-sm:hidden">C</Kbd>
          </Button>
        </>
      }
    >
      {/* Remounted per organization, so the typed service starts again. */}
      <Toolbar key={organization} {...props} />
      {/* Remounted per filter, so the page and the selection start again. */}
      <div className="grid gap-4" key={JSON.stringify(search)}>
        <DebtList {...props} />
      </div>
      <NewDebtDialog
        organization={organization}
        open={creating}
        onOpenChange={setCreating}
        suggestions={services}
      />
      <ImportDialog open={importing} onOpenChange={setImporting} />
    </Page>
  )
}
