import { Tabs as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/** DESIGN.md › Tabs. The selected tab has the surface, outline and lip. */
export const Tabs = Primitive.Root

export function TabsList({ className, ...props }: ComponentProps<typeof Primitive.List>) {
  // On a phone the tabs stay in one line and scroll, instead of wrapping.
  return (
    <Primitive.List
      className={cn(
        'flex flex-wrap items-start gap-1 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:pb-1 max-sm:[scrollbar-width:none]',
        className
      )}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      className={cn(
        'frame inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border-transparent px-4 text-label font-extrabold text-muted-foreground transition-colors hover:bg-card hover:text-foreground active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-40',
        'data-[state=active]:lip data-[state=active]:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:active:translate-y-0 data-[state=active]:[&_[data-count]]:text-primary-text',
        className
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content className={cn('mt-4 focus-visible:outline-none', className)} {...props} />
  )
}
