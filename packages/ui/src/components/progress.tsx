import { Progress as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/** DESIGN.md › Progress bar: green fill on a raised track. `value` is 0–100. */
export function Progress({
  className,
  value,
  ...props
}: ComponentProps<typeof Primitive.Root> & { value: number }) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <Primitive.Root
      value={clamped}
      className={cn('relative h-3 w-full overflow-hidden rounded-full bg-popover', className)}
      {...props}
    >
      <Primitive.Indicator
        className="h-full rounded-full bg-success transition-[width] duration-150"
        style={{ width: `${clamped}%` }}
      />
    </Primitive.Root>
  )
}
