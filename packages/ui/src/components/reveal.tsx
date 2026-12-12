import { CircleAlert } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

/**
 * DESIGN.md › Motion › Reveal: a row that opens in place. Its height grows from
 * 0 while the content fades in and slides 8px; closed, it takes no space and
 * stays out of the keyboard and screen readers.
 */
export function Reveal({
  open,
  className,
  children
}: {
  open: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-open={open || undefined}
      inert={!open}
      className={cn(
        'group/reveal grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-in motion-reduce:transition-none',
        'data-open:grid-rows-[1fr] data-open:duration-400 data-open:ease-[cubic-bezier(0.16,1,0.3,1)]',
        className
      )}
    >
      <div className="-m-1 min-h-0 overflow-hidden p-1">
        <div className="-translate-y-2 opacity-0 transition-[opacity,translate] duration-200 ease-in group-data-open/reveal:translate-y-0 group-data-open/reveal:opacity-100 group-data-open/reveal:delay-60 group-data-open/reveal:duration-400 group-data-open/reveal:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-y-0 motion-reduce:transition-none">
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * DESIGN.md › Feedback balloon: what to fix in a field, pointing at it. Put it
 * inside a `Reveal` right below the field and link them with
 * `aria-describedby`.
 */
export function FieldBubble({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role="alert"
      className={cn(
        'relative mt-3 flex items-start gap-2 rounded-control bg-destructive px-3 py-2.5 text-[0.875rem] leading-[1.4] font-semibold text-destructive-foreground',
        "before:absolute before:-top-1.25 before:left-4.5 before:size-2.5 before:rotate-45 before:rounded-[2px] before:bg-inherit before:content-['']",
        className
      )}
      {...props}
    >
      <CircleAlert aria-hidden strokeWidth={2.25} className="mt-px size-4.5 shrink-0" />
      <span>{children}</span>
    </div>
  )
}
