import { Check, Minus } from 'lucide-react'
import { Checkbox as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export function Checkbox({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className={cn(
        'frame group grid size-5 shrink-0 cursor-pointer place-items-center rounded-sm border-input bg-background text-primary-foreground transition-colors hover:border-muted-foreground disabled:pointer-events-none disabled:opacity-40 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
        className
      )}
      {...props}
    >
      <Primitive.Indicator>
        <Check
          className="size-3.5 group-data-[state=indeterminate]:hidden"
          strokeWidth={3}
          aria-hidden
        />
        <Minus
          className="hidden size-3.5 group-data-[state=indeterminate]:block"
          strokeWidth={3}
          aria-hidden
        />
      </Primitive.Indicator>
    </Primitive.Root>
  )
}
