import { useTranslation } from '@twig/i18n'
import { Label, Select } from '@twig/ui'
import { useId } from 'react'

import { useOrganizations } from '../api/organization'

/** Where the graph comes from: this machine, or an organization of the person. */
export function SourcePicker({
  organization,
  onChange
}: {
  organization: string | undefined
  onChange: (organization: string | undefined) => void
}) {
  const { t } = useTranslation('organization')
  const id = useId()
  const organizations = useOrganizations()
  const list = organizations.data ?? []
  // An organization in the address stays chosen while the list loads.
  const known = !organization || list.some((entry) => entry.id === organization)

  return (
    <div className="grid gap-1">
      <Label htmlFor={id}>{t('source')}</Label>
      <Select
        id={id}
        className="w-full"
        value={organization ?? ''}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <option value="">{t('local')}</option>
        {list.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name}
          </option>
        ))}
        {!known && <option value={organization}>{organization}</option>}
      </Select>
      {organizations.isError && (
        <p className="text-xs text-destructive">{t('organizationsFailed')}</p>
      )}
    </div>
  )
}
