import { criticalities, relations } from '@twig/knowledge'
import { useTranslation } from '@twig/i18n'
import { Checkbox, Input, Label } from '@twig/ui'
import { useId } from 'react'

import type { Filters } from '../model/view'

function Choices<T extends string>(props: {
  legend: string
  options: readonly T[]
  chosen: T[]
  label: (option: T) => string
  onChange: (chosen: T[]) => void
}) {
  const id = useId()
  return (
    <fieldset className="grid gap-1">
      <legend className="mb-1 text-xs text-muted-foreground">{props.legend}</legend>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {props.options.map((option) => (
          <div key={option} className="flex items-center gap-1.5">
            <Checkbox
              id={`${id}-${option}`}
              checked={props.chosen.includes(option)}
              onCheckedChange={(checked) =>
                props.onChange(
                  props.options.filter((other) =>
                    other === option ? checked === true : props.chosen.includes(other)
                  )
                )
              }
            />
            <Label htmlFor={`${id}-${option}`}>{props.label(option)}</Label>
          </div>
        ))}
      </div>
    </fieldset>
  )
}

export function GraphFilters(props: { filters: Filters; onChange: (filters: Filters) => void }) {
  const { t } = useTranslation('graph')
  const { filters, onChange } = props
  return (
    <section className="grid gap-3">
      <Input
        type="search"
        aria-label={t('search')}
        placeholder={t('search')}
        defaultValue={filters.search}
        onChange={(event) => onChange({ ...filters, search: event.target.value })}
      />
      <Choices
        legend={t('byCriticality')}
        options={criticalities}
        chosen={filters.criticalities}
        label={(level) => t(`criticality.${level}`)}
        onChange={(chosen) => onChange({ ...filters, criticalities: chosen })}
      />
      <Choices
        legend={t('byRelation')}
        options={relations}
        chosen={filters.relations}
        label={(relation) => t(`relation.${relation}`)}
        onChange={(chosen) => onChange({ ...filters, relations: chosen })}
      />
    </section>
  )
}
