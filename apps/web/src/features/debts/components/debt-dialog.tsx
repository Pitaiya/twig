import { zodResolver } from '@hookform/resolvers/zod'
import type { Debt } from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import { Alert, Button, Dialog } from '@twig/ui'
import { useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Failure } from '../../../shared/failure'
import { useNotify } from '../../../shared/notify'
import { Field } from '../../../shared/field'
import { useDeleteDebt, useUpdateDebt } from '../api/debts'
import { debtForm, formOf, scanStatusChange, toChange, type DebtForm } from '../model/debt'
import { repositoryUrl } from '../model/view'
import { showMoment } from './dates'
import { DebtFields } from './debt-fields'
import { KanbanLinks } from './kanban-links'

interface Props {
  debt: Debt
  organization: string
  onClose: () => void
}

function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-2 text-body-sm max-sm:grid-cols-1 max-sm:gap-0">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="break-all">{children}</dd>
    </div>
  )
}

/** What the scan says about a debt. A person cannot change it. */
function ScanDetails({ debt }: { debt: Debt }) {
  const { t, i18n } = useTranslation('debts')
  const location = debt.location && [debt.location.file, debt.location.line].filter(Boolean)
  return (
    <>
      {debt.description && <p className="text-body whitespace-pre-wrap">{debt.description}</p>}
      <dl className="grid gap-1">
        {debt.category && <Detail name={t('field.category')}>{debt.category}</Detail>}
        {location && <Detail name={t('field.location')}>{location.join(':')}</Detail>}
        {debt.check && <Detail name={t('field.check')}>{debt.check}</Detail>}
        {debt.repo && (
          <Detail name={t('field.repo')}>
            <a
              href={repositoryUrl(debt.repo)}
              target="_blank"
              rel="noreferrer"
              className="text-primary-text"
            >
              {debt.repo}
            </a>
          </Detail>
        )}
        {debt.first_seen_at && (
          <Detail name={t('field.firstSeen')}>
            {showMoment(debt.first_seen_at, i18n.language)}
          </Detail>
        )}
        {debt.last_seen_at && (
          <Detail name={t('field.lastSeen')}>{showMoment(debt.last_seen_at, i18n.language)}</Detail>
        )}
      </dl>
    </>
  )
}

/** A debt of the scan: a person accepts or reopens it and sets its due date. */
function ScanActions({ debt, organization, onClose }: Props) {
  const { t } = useTranslation('debts')
  const update = useUpdateDebt(organization)
  const [dueDate, setDueDate] = useState(debt.due_date ?? '')
  const next = scanStatusChange(debt)
  const save = (body: Parameters<typeof update.mutate>[0]['body']) =>
    update.mutate({ debt: debt.id, body }, { onSuccess: onClose })

  return (
    <div className="grid gap-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          save({ due_date: dueDate || null })
        }}
      >
        <Field
          type="date"
          label={t('field.dueDate')}
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={update.isPending || dueDate === (debt.due_date ?? '')}
        >
          {t('edit.saveDueDate')}
        </Button>
      </form>
      {next ? (
        <Button disabled={update.isPending} onClick={() => save({ status: next })}>
          {t(next === 'accepted' ? 'edit.accept' : 'edit.reopen')}
        </Button>
      ) : (
        <Alert>{t('edit.resolvedByScan')}</Alert>
      )}
      <Failure error={update.error} known={{ 409: t('edit.conflict') }} />
    </div>
  )
}

/** A manual debt: every field changes, and it can be deleted. */
function ManualEditor({ debt, organization, onClose }: Props) {
  const { t } = useTranslation('debts')
  const notify = useNotify()
  const update = useUpdateDebt(organization)
  const remove = useDeleteDebt(organization)
  const [deleting, setDeleting] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm<DebtForm>({
    resolver: zodResolver(debtForm),
    defaultValues: formOf(debt),
    mode: 'onTouched'
  })
  const [kind, services, due] = useWatch({ control, name: ['kind', 'services', 'due_date'] })

  const submit = handleSubmit((values) => {
    const body = toChange(debt, values)
    if (!body) return onClose()
    update.mutate(
      { debt: debt.id, body },
      {
        onSuccess: () => {
          onClose()
          notify(t('saved'))
        }
      }
    )
  })

  return (
    <form className="grid gap-3" noValidate onSubmit={(event) => void submit(event)}>
      {debt.created_by && (
        <p className="text-body-sm text-muted-foreground">
          {t('edit.createdBy', { email: debt.created_by })}
        </p>
      )}
      <DebtFields
        register={register}
        control={control}
        setValue={setValue}
        errors={errors}
        kind={kind}
        services={services}
        due={due}
        saved
      />
      <Failure error={update.error} known={{ 409: t('edit.conflict') }} />
      <Failure error={remove.error} known={{ 409: t('edit.conflict') }} />
      <div className="flex flex-wrap justify-end gap-2">
        {deleting ? (
          <>
            <span className="mr-auto self-center text-body-sm">{t('edit.deleteConfirm')}</span>
            <Button type="button" variant="secondary" onClick={() => setDeleting(false)}>
              {t('cancel')}
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(debt.id, {
                  onSuccess: () => {
                    onClose()
                    notify(t('deleted'))
                  }
                })
              }
            >
              {t('edit.deleteYes')}
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="ghost"
              className="mr-auto"
              onClick={() => setDeleting(true)}
            >
              {t('edit.delete')}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={update.isPending}>
              {t('edit.save')}
            </Button>
          </>
        )}
      </div>
    </form>
  )
}

export function DebtDialog(props: Props & { open: boolean }) {
  const { t } = useTranslation('debts')
  const shared = useTranslation('shared').t
  const { debt, open, onClose } = props
  return (
    <Dialog
      closeLabel={shared('close')}
      open={open}
      onOpenChange={(next) => !next && onClose()}
      size="form"
      title={debt.title}
      description={t(`origin.${debt.origin}Long`, {
        service: debt.service_ids.join(', ') || t(`kind.${debt.kind}`)
      })}
    >
      {open && (
        <>
          {debt.origin === 'manual' ? (
            <ManualEditor {...props} />
          ) : (
            <>
              <ScanDetails debt={debt} />
              <ScanActions {...props} />
            </>
          )}
          <KanbanLinks debt={debt} organization={props.organization} />
        </>
      )}
    </Dialog>
  )
}
