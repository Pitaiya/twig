import { Switch as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/** DESIGN.md › Switch: 44×24, grey when off, pink when on. */
export function Switch({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className={cn(
        'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-input p-1 transition-colors hover:bg-input-hover disabled:pointer-events-none disabled:opacity-40 data-[state=checked]:bg-primary data-[state=checked]:hover:bg-primary-hover',
        className
      )}
      {...props}
    >
      <Primitive.Thumb className="block size-4 rounded-full bg-primary-foreground transition-transform data-[state=checked]:translate-x-5" />
    </Primitive.Root>
  )
}
