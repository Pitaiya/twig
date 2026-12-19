import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/**
 * The only thing that moves on its own, and only while an action the person
 * started is running (DESIGN.md › Motion). It takes the color of the text.
 */
export function Spinner({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-4 shrink-0 animate-spin rounded-full border-[2.25px] border-current border-r-transparent [animation-duration:700ms]',
        className
      )}
      {...props}
    />
  )
}
