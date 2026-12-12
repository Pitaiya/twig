import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { Toast as Primitive } from 'radix-ui'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

const tones = {
  neutral: { icon: Info, color: 'text-muted-foreground' },
  success: { icon: CircleCheck, color: 'text-success' },
  error: { icon: CircleAlert, color: 'text-destructive' }
} as const

/** Wrap the app once; toasts stack 24px from the bottom right corner. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Primitive.Provider duration={5000}>
      {children}
      <Primitive.Viewport className="fixed right-6 bottom-6 z-50 flex w-90 max-w-[calc(100vw-3rem)] flex-col gap-2 outline-none" />
    </Primitive.Provider>
  )
}

export interface ToastProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tone?: keyof typeof tones
  closeLabel: string
  children: ReactNode
}

/** DESIGN.md › Toast. Errors stay until closed; the rest go away in 5s. */
export function Toast({ open, onOpenChange, tone = 'neutral', closeLabel, children }: ToastProps) {
  const { icon: Icon, color } = tones[tone]
  return (
    <Primitive.Root
      open={open}
      onOpenChange={onOpenChange}
      type={tone === 'error' ? 'foreground' : 'background'}
      duration={tone === 'error' ? Infinity : undefined}
      className="frame flex items-start gap-3 rounded-control border-border bg-popover px-4 py-3 text-body text-foreground"
    >
      <Icon aria-hidden strokeWidth={2.25} className={cn('mt-0.5 size-5 shrink-0', color)} />
      <Primitive.Description className="min-w-0 flex-1">{children}</Primitive.Description>
      <Primitive.Close asChild>
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="-my-1 -mr-2">
          <X strokeWidth={2.25} aria-hidden />
        </Button>
      </Primitive.Close>
    </Primitive.Root>
  )
}
