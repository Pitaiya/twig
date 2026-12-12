import { useTranslation } from '@twig/i18n'
import { Button } from '@twig/ui'
import { X } from 'lucide-react'

import type { Snapshot } from '../../../../shared/api'
import { useRemoveRepository } from '../api/use-workspace'
import { OpenRepository } from './open-repository'

export function RepositoryList({ snapshot }: { snapshot: Snapshot }) {
  const { t } = useTranslation('workspace')
  const remove = useRemoveRepository()
  const { repositories, graph } = snapshot
  const name = (key: string) => repositories.find((entry) => entry.key === key)?.name ?? key

  return (
    <section className="grid gap-2">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase">{t('title')}</h2>
      <ul className="grid gap-1">
        {repositories.map((repository) => (
          <li key={repository.key} className="flex items-center gap-1 text-sm">
            <span className="min-w-0 flex-1 truncate" title={repository.folder}>
              {repository.name}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('remove', { name: repository.name })}
              title={t('remove', { name: repository.name })}
              onClick={() => remove.mutate(repository.key)}
            >
              <X className="size-4" aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <OpenRepository variant="secondary" />
      {graph.problems.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-destructive">
            {t('problems', { count: graph.problems.length })}
          </summary>
          <ul className="mt-1 grid gap-1 text-xs text-muted-foreground">
            {graph.problems.map((problem) => {
              const path = [name(problem.repository), problem.path].filter(Boolean).join('/')
              const field = problem.field ? ` (${problem.field})` : ''
              return (
                <li
                  key={`${problem.repository} ${problem.path} ${problem.code} ${problem.field}`}
                  className="break-words"
                >
                  {`${path}: ${t(`problem.${problem.code}`)}${field}`}
                </li>
              )
            })}
          </ul>
        </details>
      )}
    </section>
  )
}
