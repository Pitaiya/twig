import type { OrganizationGraph } from '@twig/api-client'
import type { GraphProblem } from '@twig/knowledge'
import { useTranslation } from '@twig/i18n'

import { shortCommit } from '../model/graph'

/** The repositories the server read for the graph, and what went wrong in them. */
export function OrganizationSummary({
  repositories,
  at,
  problems
}: {
  repositories: OrganizationGraph['repositories']
  at: string
  problems: GraphProblem[]
}) {
  const { t, i18n } = useTranslation('organization')
  return (
    <section className="grid gap-2">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase">{t('repositories')}</h2>
      {repositories.length === 0 && <p className="text-sm">{t('noRepositories')}</p>}
      <ul className="grid gap-1">
        {repositories.map((repository) => (
          <li key={repository.full_name} className="flex items-center gap-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{repository.full_name}</span>
            <code className="text-xs text-muted-foreground">{shortCommit(repository.commit)}</code>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {t('builtAt', { date: new Date(at).toLocaleString(i18n.language) })}
      </p>
      {problems.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-destructive">
            {t('problems', { count: problems.length })}
          </summary>
          <ul className="mt-1 grid gap-1 text-xs text-muted-foreground">
            {problems.map((problem) => (
              <li
                key={`${problem.repository} ${problem.path} ${problem.code} ${problem.field}`}
                className="break-words"
              >
                {`${problem.repository}/${problem.path}: ${t(`problem.${problem.code}`)}${
                  problem.field ? ` (${problem.field})` : ''
                }`}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
