import type { Debt, KanbanLink } from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import { Alert, BrandIcon, Button, Checkbox, Select, brands, type Brand } from '@twig/ui'
import { ExternalLink, X } from 'lucide-react'
import { useId, useState } from 'react'

import { Field } from '../../../shared/field'
import { useNotify } from '../../../shared/notify'
import { useUpdateDebt } from '../api/debts'
import { parseKanbanLink } from '../model/links'

const isBrand = (name: string): name is Brand => name in brands

/**
 * The kanban items linked to a debt (docs/interface.md › Rodada 4, Q20). The
 * person pastes them; creating them in the kanban is still a closed door.
 */
export function KanbanLinks({ debt, organization }: { debt: Debt; organization: string }) {
  const { t } = useTranslation('debts')
  const notify = useNotify()
  const update = useUpdateDebt(organization)
  const id = useId()
  const [text, setText] = useState('')
  const [type, setType] = useState<KanbanLink['type']>('story')
  const [problem, setProblem] = useState<string>()

  const save = (links: KanbanLink[], body: { status?: 'resolved' } = {}) =>
    update.mutate(
      { debt: debt.id, body: { links, ...body } },
      { onSuccess: () => notify(t('kanban.saved')) }
    )

  const add = () => {
    const link = parseKanbanLink(text, type)
    if (!link) return setProblem(t('kanban.pasteInvalid'))
    if (debt.links.some((l) => l.url === link.url)) return setProblem(t('kanban.duplicate'))
    setProblem(undefined)
    setText('')
    save([...debt.links, link])
  }

  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-3">
      <h3 id={`${id}-title`} className="text-title font-extrabold">
        {t('kanban.title')}
      </h3>
      {debt.resolution_suggested && (
        <Alert tone="success">
          <span className="flex flex-wrap items-center gap-3">
            <span className="flex-1">
              {debt.origin === 'manual' ? t('kanban.suggested') : t('kanban.suggestedScan')}
            </span>
            {debt.origin === 'manual' && (
              <Button
                size="sm"
                disabled={update.isPending}
                onClick={() =>
                  update.mutate(
                    { debt: debt.id, body: { status: 'resolved' } },
                    { onSuccess: () => notify(t('saved')) }
                  )
                }
              >
                {t('kanban.resolve')}
              </Button>
            )}
          </span>
        </Alert>
      )}
      {debt.links.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('kanban.empty')}</p>
      ) : (
        <ul className="grid gap-2">
          {debt.links.map((link, index) => (
            <li
              key={link.url}
              className="frame flex items-center gap-3 rounded-control border-border bg-card px-3 py-2"
            >
              {isBrand(link.provider) && (
                <BrandIcon brand={link.provider} className="size-4 text-muted-foreground" />
              )}
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 flex-1 items-center gap-1.5 font-semibold text-primary-text"
              >
                <span className="truncate">{link.key}</span>
                <ExternalLink className="size-3.5 shrink-0" aria-hidden />
              </a>
              <span className="text-caption text-muted-foreground">{t(`kanban.${link.type}`)}</span>
              <label className="flex items-center gap-1.5 text-body-sm">
                <Checkbox
                  checked={link.done}
                  disabled={update.isPending}
                  onCheckedChange={(checked) =>
                    save(
                      debt.links.map((l, i) => (i === index ? { ...l, done: checked === true } : l))
                    )
                  }
                />
                {t('kanban.done')}
              </label>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('kanban.remove', { key: link.key })}
                disabled={update.isPending}
                onClick={() => save(debt.links.filter((_, i) => i !== index))}
              >
                <X aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="grid items-start gap-2 sm:grid-cols-[1fr_9rem_auto]"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          add()
        }}
      >
        <Field
          label={t('kanban.paste')}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://…/browse/TASK-42"
          value={text}
          onChange={(event) => setText(event.target.value)}
          hint={t('kanban.pasteHint')}
          invalid={problem}
        />
        <div className="grid gap-2">
          <label htmlFor={`${id}-type`} className="text-field-label font-bold">
            {t('kanban.type')}
          </label>
          <Select
            id={`${id}-type`}
            value={type}
            onChange={(event) => setType(event.target.value as KanbanLink['type'])}
          >
            <option value="story">{t('kanban.story')}</option>
            <option value="subtask">{t('kanban.subtask')}</option>
          </Select>
        </div>
        <Button type="submit" variant="secondary" className="sm:mt-7" disabled={update.isPending}>
          {t('kanban.add')}
        </Button>
      </form>
    </section>
  )
}
