import { useTranslation } from '@twig/i18n'
import {
  Choice,
  ChoiceGroup,
  cn,
  Label,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Select,
  Textarea
} from '@twig/ui'
import { CalendarDays, Check, ChevronDown, X } from 'lucide-react'
import { useId } from 'react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue
} from 'react-hook-form'

import { Field } from '../../../shared/field'
import { servicesIn, severities, statuses, type DebtForm } from '../model/debt'
import { kinds, type Kind } from '../model/view'
import { kindIcons, severityDot } from './kind'

const chip =
  'frame inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border-input bg-background px-3 text-body-sm font-semibold hover:border-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** Severity and due date, as chips under the fields (Linear's properties). */
function Properties({
  control,
  register,
  setValue,
  due
}: {
  control: Control<DebtForm>
  register: UseFormRegister<DebtForm>
  setValue: UseFormSetValue<DebtForm>
  due: string
}) {
  const { t, i18n } = useTranslation('debts')
  const id = useId()
  const dueText = due
    ? t('form.dueOn', {
        date: new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' }).format(
          new Date(`${due}T00:00:00`)
        )
      })
    : t('form.noDue')
  return (
    <div className="grid gap-2">
      <span id={`${id}-label`} className="text-field-label font-bold">
        {t('form.properties')}
      </span>
      <div role="group" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2">
        <Controller
          control={control}
          name="severity"
          render={({ field }) => (
            <Menu>
              <MenuTrigger className={chip}>
                <span
                  className={cn('size-2.5 rounded-full', severityDot[field.value])}
                  aria-hidden
                />
                {t('form.severityChip', { value: t(`severity.${field.value}`) })}
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </MenuTrigger>
              <MenuContent aria-label={t('field.severity')}>
                {severities.map((severity) => (
                  <MenuItem key={severity} onSelect={() => field.onChange(severity)}>
                    <span
                      className={cn('size-2.5 rounded-full', severityDot[severity])}
                      aria-hidden
                    />
                    <span className="flex-1">{t(`severity.${severity}`)}</span>
                    {severity === field.value && (
                      <Check className="text-primary-text" aria-hidden />
                    )}
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
          )}
        />
        <label className={chip}>
          <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">{t('form.due')}</span>
          <span aria-hidden>{dueText}</span>
          <input
            type="date"
            className="w-0 opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            {...register('due_date')}
          />
        </label>
        {due && (
          <button
            type="button"
            className={cn(chip, 'px-2')}
            aria-label={t('form.clearDue')}
            onClick={() => setValue('due_date', '', { shouldDirty: true })}
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * The inputs of a manual debt. The type comes first and decides the rest: a
 * debt in the code has one service and a file; a product may touch none; an
 * assessment touches one or more. A saved debt also has a status.
 */
export function DebtFields({
  register,
  control,
  setValue,
  errors,
  kind,
  services,
  due,
  saved,
  suggestions = []
}: {
  register: UseFormRegister<DebtForm>
  control: Control<DebtForm>
  setValue: UseFormSetValue<DebtForm>
  errors: FieldErrors<DebtForm>
  kind: Kind | ''
  services: string
  due: string
  saved: boolean
  /** Services already seen in the organization. */
  suggestions?: string[]
}) {
  const { t } = useTranslation('debts')
  const id = useId()
  const optional = t('field2.optional')
  const servicesError = () => {
    if (!errors.services) return undefined
    if (!/^[a-z0-9,\s-]*$/.test(services) || servicesIn(services).some((s) => !/^[a-z]/.test(s))) {
      return t('form.servicesInvalid')
    }
    return kind === 'code' ? t('form.serviceCodeInvalid') : t('form.servicesAssessmentInvalid')
  }
  return (
    <div className="grid gap-5">
      <ChoiceGroup legend={t('form.kindLegend')}>
        {kinds.map((option) => (
          <Choice
            key={option}
            value={option}
            icon={kindIcons[option]}
            title={t(`kind.${option}`)}
            description={t(`kind.${option}About`)}
            {...register('kind')}
          />
        ))}
      </ChoiceGroup>
      {errors.kind && (
        <p role="alert" className="-mt-3 text-body-sm font-semibold text-destructive">
          {t('form.kindInvalid')}
        </p>
      )}
      {!kind ? (
        <p className="frame rounded-control border-dashed border-border p-4 text-center text-body-sm text-muted-foreground">
          {t('form.kindFirst')}
        </p>
      ) : (
        <>
          <Field
            label={t('field.title')}
            placeholder={t('form.titlePlaceholder')}
            autoComplete="off"
            hint={t('form.titleHint')}
            invalid={errors.title && t('field.titleInvalid')}
            {...register('title')}
          />
          <div className="grid gap-2">
            <Label htmlFor={`${id}-description`}>
              {t('field.description')}
              <span className="ml-1 font-semibold text-muted-foreground">{optional}</span>
            </Label>
            <Textarea
              id={`${id}-description`}
              rows={4}
              aria-describedby={`${id}-description-hint`}
              {...register('description')}
            />
            <p id={`${id}-description-hint`} className="text-body-sm text-muted-foreground">
              {t('form.descriptionHint')}
            </p>
          </div>
          <div className={cn('grid gap-4', kind === 'code' && 'sm:grid-cols-2')}>
            <Field
              label={kind === 'code' ? t('form.serviceCode') : t('form.services')}
              optional={kind === 'product' ? optional : undefined}
              placeholder={kind === 'code' ? 'payments-api' : 'payments-api, ledger'}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              list={suggestions.length > 0 ? `${id}-services` : undefined}
              hint={kind === 'code' ? t('form.serviceCodeHint') : t('form.servicesHint')}
              invalid={servicesError()}
              {...register('services')}
            />
            {suggestions.length > 0 && (
              <datalist id={`${id}-services`}>
                {suggestions.map((service) => (
                  <option key={service} value={service} />
                ))}
              </datalist>
            )}
            {kind === 'code' && (
              <div className="grid grid-cols-[1fr_5.5rem] items-start gap-2">
                <Field
                  label={t('field.file')}
                  optional={optional}
                  placeholder="src/charge.ts"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="font-mono"
                  hint={t('form.fileHint')}
                  {...register('file')}
                />
                <Field
                  label={t('field.line')}
                  inputMode="numeric"
                  placeholder="42"
                  className="font-mono"
                  invalid={errors.line && t('field.lineInvalid')}
                  {...register('line')}
                />
              </div>
            )}
          </div>
          {saved && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor={`${id}-status`}>{t('field.status')}</Label>
                <Select id={`${id}-status`} {...register('status')}>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {t(`status.${status}`)}
                    </option>
                  ))}
                </Select>
              </div>
              <Field label={t('field.category')} optional={optional} {...register('category')} />
            </div>
          )}
          <Properties control={control} register={register} setValue={setValue} due={due} />
        </>
      )}
    </div>
  )
}
