import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

/*
 * DESIGN.md › Text field. Flat (no lip); focus turns the outline pink instead
 * of adding the ring, so it never doubles up.
 */
export const field =
  'frame w-full rounded-control border-input bg-background px-3 text-body text-foreground transition-colors placeholder:text-muted-foreground hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive'

export type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
  /** `lg` (48px) is for focused forms such as sign in (DESIGN.md › Layout). */
  size?: 'md' | 'lg'
  /**
   * A short field (DESIGN.md › Short field): the icon says what it is and the
   * placeholder says what to do. Give it an accessible name with `aria-label`
   * or a visually hidden label, since no label shows.
   */
  icon?: LucideIcon
}

export function Input({ className, icon: Icon, size = 'md', ...props }: InputProps) {
  const height = size === 'lg' ? 'h-12' : 'h-10'
  if (!Icon) return <input className={cn(field, height, className)} {...props} />
  return (
    <span className="group relative block">
      <Icon
        aria-hidden
        strokeWidth={2.25}
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground group-has-aria-invalid:text-destructive"
      />
      <input className={cn(field, height, 'pl-11', className)} {...props} />
    </span>
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(field, 'min-h-24 [field-sizing:content] py-2.5', className)}
      {...props}
    />
  )
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <span className="relative inline-flex">
      <select
        className={cn(field, 'h-10 w-full cursor-pointer appearance-none pr-10', className)}
        {...props}
      />
      <ChevronDown
        aria-hidden
        strokeWidth={2.25}
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  )
}
