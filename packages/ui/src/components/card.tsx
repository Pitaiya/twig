import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/**
 * A static card is flat; `interactive` gives it the lip and the press, for
 * cards that are themselves a button or a link (DESIGN.md › Card).
 */
export function Card({
  className,
  interactive,
  ...props
}: ComponentProps<'div'> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        'frame rounded-box border-border bg-card p-5',
        interactive && 'lip cursor-pointer hover:border-input',
        className
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, children, ...props }: ComponentProps<'h2'>) {
  return (
    <h2 className={cn('text-title font-extrabold', className)} {...props}>
      {children}
    </h2>
  )
}
