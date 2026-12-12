import { Avatar as AvatarPrimitive, Separator as SeparatorPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/** A technical name inside running text. In metadata use plain `font-mono`. */
export function Code({ className, ...props }: ComponentProps<'code'>) {
  return (
    <code
      className={cn('rounded-sm bg-popover px-1.5 py-0.5 font-mono text-[0.8125rem]', className)}
      {...props}
    />
  )
}

/** A keyboard shortcut. Not clickable, so it has no lip. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn(
        'frame inline-flex h-5.5 items-center rounded-sm border-border bg-popover px-1.5 font-mono text-[0.75rem] text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}

/** A static placeholder in the shape of what is loading: it does not shimmer. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div aria-hidden className={cn('rounded-sm bg-popover', className)} {...props} />
}

export function Separator({ className, ...props }: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      className={cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:self-stretch',
        className
      )}
      {...props}
    />
  )
}

/** A person: their photo, or their initials while it loads or when missing. */
export function Avatar({
  name,
  src,
  compact,
  className
}: {
  name: string
  src?: string
  compact?: boolean
  className?: string
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
  return (
    <AvatarPrimitive.Root
      className={cn(
        'frame inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-border bg-popover font-extrabold',
        compact ? 'size-6 text-[0.6875rem]' : 'size-8 text-label-sm',
        className
      )}
    >
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback aria-label={name}>{initials}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
