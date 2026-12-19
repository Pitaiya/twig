import { X } from 'lucide-react'
import { Dialog as Primitive } from 'radix-ui'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

export interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  /** Shows the close button in the corner, with this accessible name. */
  closeLabel?: string
  /**
   * `form` is the creation form of DESIGN.md › Formulários de criação: 680px
   * wide, and the whole screen on a phone, with the actions held at the bottom.
   */
  size?: 'default' | 'form'
  /** Beside the title, before the close button: a short status. */
  status?: ReactNode
  /** Actions, aligned to the right below the text. */
  children?: ReactNode
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  size = 'default',
  status,
  children
}: DialogProps) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-40 bg-overlay" />
        <Primitive.Content
          data-size={size}
          onOpenAutoFocus={focusFirstField}
          className={cn(
            'group/dialog frame fixed top-1/2 left-1/2 z-50 flex max-h-[85vh] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-x-hidden overflow-y-auto rounded-box border-border bg-popover p-6 outline-none',
            size === 'default' && 'w-[min(30rem,92vw)]',
            size === 'form' &&
              'w-[min(42.5rem,94vw)] max-sm:inset-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0 max-sm:px-4 max-sm:pb-0'
          )}
        >
          <div className="flex items-start gap-3">
            <Primitive.Title className="flex-1 text-heading font-extrabold">
              {title}
            </Primitive.Title>
            {status && (
              <span className="mt-1 flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
                {status}
              </span>
            )}
            {closeLabel && (
              <Primitive.Close asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={closeLabel}
                  className="-mt-1 -mr-2"
                >
                  <X strokeWidth={2.25} aria-hidden />
                </Button>
              </Primitive.Close>
            )}
          </div>
          <Primitive.Description className="text-body text-muted-foreground">
            {description}
          </Primitive.Description>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}

const field =
  'input:not([type=hidden]):not([disabled]):not([tabindex="-1"]),textarea:not([disabled]),select:not([disabled]),[role=radio]:not([disabled]):not([tabindex="-1"])'

/**
 * A dialog that asks for something opens on its first field, not on the close
 * button; one with no fields keeps Radix's own choice.
 */
function focusFirstField(event: Event) {
  const first = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(field)
  if (!first) return
  event.preventDefault()
  first.focus()
}

/** The row of actions at the bottom of a dialog: secondary first, primary last. */
export function DialogActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-end gap-3 group-data-[size=form]/dialog:max-sm:sticky group-data-[size=form]/dialog:max-sm:bottom-0 group-data-[size=form]/dialog:max-sm:-mx-4 group-data-[size=form]/dialog:max-sm:mt-auto group-data-[size=form]/dialog:max-sm:border-t-2 group-data-[size=form]/dialog:max-sm:border-border group-data-[size=form]/dialog:max-sm:bg-popover group-data-[size=form]/dialog:max-sm:px-4 group-data-[size=form]/dialog:max-sm:py-3 group-data-[size=form]/dialog:max-sm:[&>button:last-child]:flex-1">
      {children}
    </div>
  )
}
