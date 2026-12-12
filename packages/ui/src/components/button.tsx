import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Spinner } from './spinner'

/*
 * DESIGN.md › Buttons. Filled variants carry the lip and sink when pressed;
 * ghost is flat and shows it is clickable by its hover.
 */
const button = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 font-extrabold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'lip bg-primary text-primary-foreground [--lip-color:var(--primary-lip)] hover:bg-primary-hover',
        secondary:
          'frame lip border-border bg-card text-foreground [--lip-color:var(--border)] hover:border-input',
        ghost:
          'bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
        danger:
          'lip bg-destructive text-destructive-foreground [--lip-color:var(--destructive-lip)] hover:bg-destructive-hover'
      },
      size: {
        md: 'h-10 rounded-control px-5 text-label [&_svg]:size-5',
        lg: 'h-12 rounded-control px-6 text-label [&_svg]:size-5',
        sm: 'h-8 rounded-sm px-3 text-label-sm [--lip-depth:3px] [&_svg]:size-4',
        icon: 'size-10 rounded-control [&_svg]:size-5',
        'icon-sm': 'size-8 rounded-sm [--lip-depth:3px] [&_svg]:size-4'
      }
    },
    defaultVariants: { variant: 'primary', size: 'md' }
  }
)

export type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof button> & {
    asChild?: boolean
    /** Shows a spinner and blocks the button while the action runs. */
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  asChild,
  loading,
  type,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Element = asChild ? Slot.Root : 'button'
  return (
    <Element
      className={cn(button({ variant, size }), className)}
      {...(asChild ? {} : { type: type ?? 'button' })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <Spinner />
          {children}
        </>
      ) : (
        children
      )}
    </Element>
  )
}
