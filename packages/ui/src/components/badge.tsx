import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/*
 * DESIGN.md › Badge. Criticality shows as a colored dot and colored text on a
 * raised pill; always pass the level name as the content, never color alone.
 */
const badge = cva(
  'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-popover px-2.5 text-label-sm font-extrabold whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'text-foreground',
        success: 'text-success',
        low: 'text-criticality-low',
        medium: 'text-criticality-medium',
        high: 'text-criticality-high',
        critical: 'text-criticality-critical'
      },
      /** Inside raised containers (dialogs, menus) the pill needs an outline. */
      outlined: { true: 'frame border-border', false: '' }
    },
    defaultVariants: { tone: 'neutral', outlined: false }
  }
)

export type BadgeTone = NonNullable<VariantProps<typeof badge>['tone']>

export function Badge({
  className,
  tone,
  outlined,
  children,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badge>) {
  const dot = tone !== undefined && tone !== null && tone !== 'neutral'
  return (
    <span className={cn(badge({ tone, outlined }), className)} {...props}>
      {dot && <span aria-hidden className="size-2 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/** A number next to a tab or navigation label. */
export function Count({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-count
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-popover px-2 text-label-sm font-extrabold text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}
