import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface ListRowProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  /** One line below the title: paths in `font-mono`, parts separated by " · ". */
  meta?: ReactNode
  /** Usually a criticality badge. */
  badge?: ReactNode
  /** Ghost buttons on the right. */
  actions?: ReactNode
  selected?: boolean
  compact?: boolean
}

/**
 * DESIGN.md › List row. A separate block per item (not a table with thin
 * lines), flat: it shows it opens the detail by its hover, not with a lip.
 */
export function ListRow({
  title,
  meta,
  badge,
  actions,
  selected,
  compact,
  className,
  ...props
}: ListRowProps) {
  return (
    <div
      data-selected={selected || undefined}
      className={cn(
        'frame flex items-center gap-3 rounded-control border-border bg-card transition-colors hover:border-input',
        compact ? 'min-h-10 px-3 py-1 text-body-sm' : 'min-h-14 px-4 py-2 text-body',
        selected && 'border-primary-text hover:border-primary-text',
        className
      )}
      {...props}
    >
      <div className="min-w-0 flex-1">
        <div className={cn('truncate font-extrabold', !compact && 'text-title')}>{title}</div>
        {meta && <div className="truncate text-body-sm text-muted-foreground">{meta}</div>}
      </div>
      {badge}
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  )
}
