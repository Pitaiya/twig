import type { LucideIcon } from 'lucide-react'
import type { AriaRole, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  /** At most one button. */
  action?: ReactNode
  /** `page` when the whole screen is empty; `section` inside a card or a page. */
  size?: 'page' | 'section'
  /** `danger` for a failure of ours (DESIGN.md › Error state): the icon turns orange-red. */
  tone?: 'neutral' | 'danger'
  /** `alert` for errors, `status` for what fixes itself, such as being offline. */
  role?: AriaRole
  /** In a bordered box, as when it takes the place of a table. */
  framed?: boolean
  className?: string
}

/**
 * DESIGN.md › Empty state and Error state. No illustration in this version. An
 * error takes the place of the content, in the same shape, never an alert
 * floating above a broken screen.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  size = 'page',
  tone = 'neutral',
  role,
  framed = false,
  className
}: EmptyStateProps) {
  return (
    <div
      role={role}
      className={cn(
        'flex flex-col items-center px-6 py-12 text-center',
        framed && 'frame rounded-box border-border py-16',
        className
      )}
    >
      <Icon
        aria-hidden
        strokeWidth={2.25}
        className={cn('size-12', tone === 'danger' ? 'text-destructive' : 'text-muted-foreground')}
      />
      <h2
        className={cn(
          'mt-4 font-black',
          size === 'page' ? 'text-display' : 'text-heading font-extrabold'
        )}
      >
        {title}
      </h2>
      <p className="mt-2 max-w-90 text-body text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
