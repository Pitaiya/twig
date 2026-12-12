import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Badge } from './badge'

/** A square for the icon of a kind of thing, such as the type of a debt. */
export function IconTile({
  icon: Icon,
  className,
  label
}: {
  icon: LucideIcon
  className?: string
  /** Named for screen readers and in the tooltip when the tile stands alone. */
  label?: string
}) {
  return (
    <span
      title={label}
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-sm bg-popover text-muted-foreground transition-colors',
        className
      )}
    >
      <Icon aria-hidden strokeWidth={2.25} className="size-4.5" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

/** A group of choice cards: one radio each, side by side. */
export function ChoiceGroup({
  legend,
  columns = 3,
  className,
  children
}: {
  legend: string
  columns?: 2 | 3
  className?: string
  children: ReactNode
}) {
  return (
    <fieldset
      className={cn(
        'm-0 grid gap-2 border-0 p-0 max-sm:grid-cols-1',
        columns === 3 ? 'grid-cols-3' : 'grid-cols-2',
        className
      )}
    >
      <legend className="mb-2 p-0 text-field-label font-bold">{legend}</legend>
      {children}
    </fieldset>
  )
}

export type ChoiceProps = Omit<ComponentProps<'input'>, 'type'> & {
  icon?: LucideIcon
  title: string
  description?: string
  /** Shows "coming soon" and blocks the choice. */
  soon?: string
  /** Something to draw above the title, such as a preview of a theme. */
  preview?: ReactNode
}

/**
 * DESIGN.md › Choice card: for a few options that change what comes next. The
 * chosen one gets the pink outline, lip and icon.
 */
export function Choice({
  icon: Icon,
  title,
  description,
  soon,
  preview,
  className,
  disabled,
  ...props
}: ChoiceProps) {
  const blocked = disabled || Boolean(soon)
  return (
    <label
      className={cn(
        'group frame lip relative flex cursor-pointer flex-col gap-1.5 rounded-control border-border bg-card p-3 [--lip-color:var(--border)] hover:border-input',
        'has-checked:border-primary-text has-checked:[--lip-color:var(--primary-lip)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        blocked && 'cursor-not-allowed opacity-55 hover:border-border',
        className
      )}
      aria-disabled={blocked || undefined}
    >
      <input type="radio" className="peer sr-only" disabled={blocked} {...props} />
      {soon && (
        <Badge outlined className="absolute top-2.5 right-2.5">
          {soon}
        </Badge>
      )}
      {preview}
      {Icon && <IconTile icon={Icon} className="group-has-checked:text-primary-text" />}
      <strong className="text-label font-extrabold leading-snug">{title}</strong>
      {description && <span className="text-body-sm text-muted-foreground">{description}</span>}
    </label>
  )
}
