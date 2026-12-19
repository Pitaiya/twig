import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import { Button, Checkbox, Dialog, DialogActions, Kbd, Label } from '@twig/ui'
import { Check } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { Failure } from '../../../shared/failure'
import { useNotify } from '../../../shared/notify'
import { useCreateDebt } from '../api/debts'
import { debtForm, emptyDebtForm, toNewDebt, type DebtForm } from '../model/debt'
import { clearDraft, hasContent, readDraft, writeDraft } from '../model/draft'
import { DebtFields } from './debt-fields'

interface Props {
  organization: string
  /** Services already seen in the organization, offered while typing. */
  suggestions?: string[]
  onClose: () => void
  onDirty: (dirty: boolean) => void
}

/** The form itself, mounted each time the dialog opens, from the kept draft. */
function NewDebtForm({ organization, suggestions, onClose, onDirty }: Props) {
  const { t } = useTranslation('debts')
  const notify = useNotify()
  const email = useAuth().session?.user.email ?? ''
  const create = useCreateDebt(organization)
  const id = useId()
  const [another, setAnother] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    setFocus,
    formState: { errors }
  } = useForm<DebtForm>({
    resolver: zodResolver(debtForm),
    defaultValues: readDraft(email, organization),
    mode: 'onTouched'
  })
  const values = useWatch({ control }) as DebtForm
  const dirty = hasContent({ ...emptyDebtForm, ...values })

  useEffect(() => {
    writeDraft(email, organization, { ...emptyDebtForm, ...values })
    onDirty(hasContent({ ...emptyDebtForm, ...values }))
  }, [email, organization, values, onDirty])

  const submit = handleSubmit((form) =>
    create.mutate(toNewDebt(form), {
      onSuccess: (debt) => {
        clearDraft(email, organization)
        notify(t('form.created', { title: debt.title }))
        if (another) {
          reset({ ...emptyDebtForm, kind: form.kind })
          create.reset()
          setTimeout(() => setFocus('title'))
        } else {
          onClose()
        }
      }
    })
  )

  const discard = () => {
    clearDraft(email, organization)
    reset(emptyDebtForm)
    onClose()
  }

  return (
    <form
      className="grid flex-1 gap-5"
      noValidate
      onSubmit={(event) => void submit(event)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          void submit()
        }
      }}
    >
      <DebtFields
        register={register}
        control={control}
        setValue={setValue}
        errors={errors}
        kind={values.kind ?? ''}
        services={values.services ?? ''}
        due={values.due_date ?? ''}
        saved={false}
        suggestions={suggestions}
      />
      <Failure error={create.error} />
      {discarding ? (
        <div
          role="alertdialog"
          aria-labelledby={`${id}-discard`}
          className="frame mt-2 flex flex-wrap items-center gap-3 rounded-control border-border bg-card p-3"
        >
          <span id={`${id}-discard`} className="flex-1 text-body font-semibold">
            {t('form.discardAsk')}
          </span>
          <Button type="button" variant="secondary" onClick={() => setDiscarding(false)}>
            {t('form.keepEditing')}
          </Button>
          <Button type="button" variant="danger" onClick={discard}>
            {t('form.discard')}
          </Button>
        </div>
      ) : (
        <DialogActions>
          <div className="mr-auto flex items-center gap-2 max-sm:w-full">
            <Checkbox
              id={`${id}-another`}
              checked={another}
              onCheckedChange={(checked) => setAnother(checked === true)}
            />
            <Label htmlFor={`${id}-another`} className="font-semibold">
              {t('form.another')}
            </Label>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => (dirty ? setDiscarding(true) : onClose())}
          >
            {t('cancel')}
          </Button>
          <Button type="submit" loading={create.isPending}>
            {t('form.submit')}
            <Kbd className="max-sm:hidden">{t('form.submitHint')}</Kbd>
          </Button>
        </DialogActions>
      )}
    </form>
  )
}

/**
 * The new manual debt, in a focused dialog (DESIGN.md › Novo débito). Closing
 * keeps the draft; only Cancel, with something written, asks to discard it.
 */
export function NewDebtDialog({
  organization,
  open,
  onOpenChange,
  suggestions
}: {
  organization: string
  open: boolean
  onOpenChange: (open: boolean) => void
  suggestions?: string[]
}) {
  const { t } = useTranslation('debts')
  const [dirty, setDirty] = useState(false)
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="form"
      title={t('create.title')}
      description={t('create.description')}
      closeLabel={t('form.close')}
      status={
        dirty && (
          <>
            <Check className="size-3.5" aria-hidden />
            {t('form.draftSaved')}
          </>
        )
      }
    >
      {open && (
        <NewDebtForm
          organization={organization}
          suggestions={suggestions}
          onClose={() => onOpenChange(false)}
          onDirty={setDirty}
        />
      )}
    </Dialog>
  )
}
