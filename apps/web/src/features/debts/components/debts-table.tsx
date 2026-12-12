import type { Debt } from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import {
  Badge,
  BrandIcon,
  Button,
  Checkbox,
  IconTile,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Progress,
  Skeleton,
  brands,
  type Brand
} from '@twig/ui'
import {
  CircleCheck,
  Ellipsis,
  Link2,
  PencilLine,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  SquareArrowOutUpRight,
  SquareKanban,
  Trash2
} from 'lucide-react'
import type { ReactNode } from 'react'

import type { DateFormat } from '../../../shared/date-format'
import { isManual, isOverdue } from '../model/debt'
import {
  fileUrl,
  kindOf,
  placeOf,
  repositoryUrl,
  servicesOf,
  showDue,
  suggestsResolving,
  tasksOf
} from '../model/view'
import { kindIcons } from './kind'

/** What a row can ask the page to do. */
export interface RowActions {
  open: (debt: Debt) => void
  setStatus: (debt: Debt, status: Debt['status']) => void
  remove: (debt: Debt) => void
  soon: (key: 'kanban' | 'link') => void
}

const columns = ['debt', 'service', 'severity', 'origin', 'due', 'tasks'] as const
const cell = 'px-3 py-3 align-middle'
const icon = { 'aria-hidden': true, strokeWidth: 2.25 } as const

function Head({ children }: { children?: ReactNode }) {
  return (
    <thead>
      <tr className="text-left text-label-sm text-muted-foreground">{children}</tr>
    </thead>
  )
}

function HeadCells() {
  const { t } = useTranslation('debts')
  return columns.map((column) => (
    <th key={column} scope="col" className={`${cell} font-bold whitespace-nowrap`}>
      {t(`column.${column}`)}
    </th>
  ))
}

const table =
  'w-full min-w-[60rem] border-collapse text-body-sm [&_tbody_tr]:border-t-(length:--stroke) [&_tbody_tr]:border-solid [&_tbody_tr]:border-border'

/** The table as it loads: the real header, rows of bars that read as text. */
export function DebtsSkeleton() {
  const { t } = useTranslation('debts')
  const widths = [
    [62, 34, 70],
    [48, 28, 56],
    [70, 40, 64],
    [54, 30, 72],
    [40, 24, 60]
  ]
  return (
    <div
      className="frame relative overflow-x-auto rounded-box border-border bg-card"
      aria-busy="true"
    >
      <span className="sr-only" role="status">
        {t('loadingList')}
      </span>
      <table className={table} aria-hidden>
        <Head>
          <th className={`${cell} w-10`} />
          <HeadCells />
          <th className={`${cell} w-12`} />
        </Head>
        <tbody>
          {widths.map(([title, path, service], index) => (
            <tr key={index}>
              <td className={cell}>
                <Skeleton className="size-5" />
              </td>
              <td className={cell}>
                <div className="flex items-center gap-3">
                  <Skeleton className="size-8 shrink-0" />
                  <div className="grid flex-1 gap-2">
                    <Skeleton className="h-3.5" style={{ width: `${title}%` }} />
                    <Skeleton className="h-3" style={{ width: `${path}%` }} />
                  </div>
                </div>
              </td>
              <td className={cell}>
                <div className="grid gap-2">
                  <Skeleton className="h-3.5" style={{ width: service }} />
                  <Skeleton className="h-3" style={{ width: (service ?? 0) + 30 }} />
                </div>
              </td>
              <td className={cell}>
                <Skeleton className="h-6 w-19 rounded-full" />
              </td>
              <td className={cell}>
                <Skeleton className="h-3.5 w-14" />
              </td>
              <td className={cell}>
                <Skeleton className="h-3.5 w-12" />
              </td>
              <td className={cell}>
                <Skeleton className="h-3.5 w-20" />
              </td>
              <td className={cell} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DebtCell({ debt, onOpen }: { debt: Debt; onOpen: () => void }) {
  const { t } = useTranslation('debts')
  const kind = kindOf(debt)
  const place = kind === 'code' ? placeOf(debt) : null
  const url = place ? fileUrl(debt) : null
  return (
    <div className="flex items-center gap-3">
      <IconTile icon={kindIcons[kind]} label={t(`kind.${kind}`)} />
      <div className="grid min-w-0 gap-0.5">
        <button
          type="button"
          onClick={onOpen}
          className="line-clamp-2 cursor-pointer text-left text-label leading-snug font-bold text-foreground hover:text-primary-text"
        >
          {debt.title}
        </button>
        {place &&
          (url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="truncate font-mono text-caption text-muted-foreground hover:text-foreground"
            >
              {place}
            </a>
          ) : (
            <span className="truncate font-mono text-caption text-muted-foreground">{place}</span>
          ))}
        {!place && debt.description && (
          <span className="truncate text-caption text-muted-foreground">{debt.description}</span>
        )}
      </div>
    </div>
  )
}

function ServiceCell({ debt }: { debt: Debt }) {
  const { t } = useTranslation('debts')
  const [first, ...rest] = servicesOf(debt)
  if (!first) return <span className="text-muted-foreground">{t('noService')}</span>
  return (
    <div className="grid gap-1">
      <span className="flex items-center gap-1.5">
        <span className="truncate font-mono">{first}</span>
        {rest.length > 0 && (
          <Badge
            title={rest.join(', ')}
            aria-label={t('moreServices', { count: rest.length + 1 })}
            className="h-5 px-2"
          >
            +{rest.length}
          </Badge>
        )}
      </span>
      {debt.repo && (
        <a
          href={repositoryUrl(debt.repo)}
          target="_blank"
          rel="noreferrer"
          aria-label={t('repository', { repo: debt.repo })}
          className="inline-flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground hover:text-foreground"
        >
          <BrandIcon brand="github" className="size-3.5" />
          <span className="truncate">{debt.repo}</span>
        </a>
      )}
    </div>
  )
}

function DueCell({ debt, today, format }: { debt: Debt; today: string; format: DateFormat }) {
  const { t, i18n } = useTranslation('debts')
  if (!debt.due_date) return <span className="text-muted-foreground">{t('noDue')}</span>
  const shown = showDue(debt.due_date, format, i18n.language, today)
  if (!isOverdue(debt, today)) return <span className="whitespace-nowrap">{shown}</span>
  return (
    <span className="grid font-bold whitespace-nowrap text-destructive">
      {shown}
      <small className="text-caption font-semibold">{t('overdue')}</small>
    </span>
  )
}

const isBrand = (value: string | undefined): value is Brand => Boolean(value && value in brands)

function TasksCell({ debt, onResolve }: { debt: Debt; onResolve: () => void }) {
  const { t } = useTranslation('debts')
  const tasks = tasksOf(debt)
  if (!tasks) return <span className="text-muted-foreground">{t('noTasks')}</span>
  if (tasks.done === tasks.total) {
    return (
      <span className="flex items-center gap-2">
        <span
          className="inline-flex items-center gap-1 font-bold text-success [&>svg]:size-4"
          aria-label={t('tasksDone', { total: tasks.total })}
        >
          <CircleCheck {...icon} />
          {tasks.done}/{tasks.total}
        </span>
        {suggestsResolving(debt) && isManual(debt) && (
          <Button variant="ghost" size="sm" onClick={onResolve}>
            {t('resolve')}
          </Button>
        )}
      </span>
    )
  }
  return (
    <span
      className="flex items-center gap-2"
      aria-label={t('tasksProgress', { done: tasks.done, total: tasks.total })}
    >
      {isBrand(tasks.provider) && (
        <BrandIcon brand={tasks.provider} className="size-3.5 text-muted-foreground" />
      )}
      <Progress value={(tasks.done / tasks.total) * 100} className="h-2 w-14" aria-hidden />
      <span className="font-bold tabular-nums">
        {tasks.done}/{tasks.total}
      </span>
    </span>
  )
}

function RowMenu({ debt, actions }: { debt: Debt; actions: RowActions }) {
  const { t } = useTranslation('debts')
  const manual = isManual(debt)
  const reopen = debt.status !== 'open'
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t('column.actionsFor', { title: debt.title })}
        >
          <Ellipsis {...icon} />
        </Button>
      </MenuTrigger>
      <MenuContent align="end" className="w-60">
        <MenuItem onSelect={() => actions.open(debt)}>
          <SquareArrowOutUpRight {...icon} />
          {t('menu.open')}
        </MenuItem>
        {reopen ? (
          (manual || debt.status === 'accepted') && (
            <MenuItem onSelect={() => actions.setStatus(debt, 'open')}>
              <RotateCcw {...icon} />
              {t('menu.reopen')}
            </MenuItem>
          )
        ) : (
          <MenuItem onSelect={() => actions.setStatus(debt, 'accepted')}>
            <ShieldCheck {...icon} />
            {t('menu.accept')}
          </MenuItem>
        )}
        {manual && debt.status !== 'resolved' && (
          <MenuItem onSelect={() => actions.setStatus(debt, 'resolved')}>
            <CircleCheck {...icon} />
            {t('menu.resolve')}
          </MenuItem>
        )}
        <MenuSeparator />
        <MenuItem onSelect={() => actions.soon('kanban')}>
          <SquareKanban {...icon} />
          {t('menu.kanban')}
        </MenuItem>
        <MenuItem onSelect={() => actions.soon('link')}>
          <Link2 {...icon} />
          {t('menu.link')}
        </MenuItem>
        {manual && (
          <>
            <MenuSeparator />
            <MenuItem className="text-destructive" onSelect={() => actions.remove(debt)}>
              <Trash2 {...icon} />
              {t('menu.delete')}
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  )
}

/** One page of debts, as a table with selection and actions per row. */
export function DebtsTable({
  debts,
  selected,
  onSelect,
  today,
  format,
  actions
}: {
  debts: Debt[]
  selected: ReadonlySet<string>
  onSelect: (ids: string[], on: boolean) => void
  today: string
  format: DateFormat
  actions: RowActions
}) {
  const { t } = useTranslation('debts')
  const all = debts.length > 0 && debts.every((debt) => selected.has(debt.id))
  const some = debts.some((debt) => selected.has(debt.id))
  return (
    <div className="frame relative overflow-x-auto rounded-box border-border bg-card">
      <table className={`${table} table-fixed`} aria-label={t('title')}>
        <colgroup>
          <col className="w-11" />
          <col />
          <col className="w-44" />
          <col className="w-28" />
          <col className="w-24" />
          <col className="w-26" />
          <col className="w-36" />
          <col className="w-13" />
        </colgroup>
        <Head>
          <th scope="col" className={cell}>
            <Checkbox
              aria-label={t('column.select')}
              checked={all ? true : some ? 'indeterminate' : false}
              onCheckedChange={(checked) =>
                onSelect(
                  debts.map((debt) => debt.id),
                  checked === true
                )
              }
            />
          </th>
          <HeadCells />
          <th scope="col" className={cell}>
            <span className="sr-only">{t('column.actions')}</span>
          </th>
        </Head>
        <tbody>
          {debts.map((debt) => (
            <tr key={debt.id} className={selected.has(debt.id) ? 'bg-accent/40' : undefined}>
              <td className={cell}>
                <Checkbox
                  aria-label={t('column.selectRow', { title: debt.title })}
                  checked={selected.has(debt.id)}
                  onCheckedChange={(checked) => onSelect([debt.id], checked === true)}
                />
              </td>
              <td className={cell}>
                <DebtCell debt={debt} onOpen={() => actions.open(debt)} />
              </td>
              <td className={cell}>
                <ServiceCell debt={debt} />
              </td>
              <td className={cell}>
                <Badge tone={debt.severity}>{t(`severity.${debt.severity}`)}</Badge>
              </td>
              <td className={cell}>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground [&>svg]:size-4">
                  {debt.origin === 'scan' ? <ScanSearch {...icon} /> : <PencilLine {...icon} />}
                  {t(`origin.${debt.origin}`)}
                </span>
              </td>
              <td className={cell}>
                <DueCell debt={debt} today={today} format={format} />
              </td>
              <td className={cell}>
                <TasksCell debt={debt} onResolve={() => actions.setStatus(debt, 'resolved')} />
              </td>
              <td className={`${cell} text-right`}>
                <RowMenu debt={debt} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
