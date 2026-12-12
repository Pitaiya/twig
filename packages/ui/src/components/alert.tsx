import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

const tones = {
  info: { icon: Info, frame: 'border-input', color: 'text-muted-foreground' },
  success: { icon: CircleCheck, frame: 'border-success', color: 'text-success' },
  warning: {
    icon: TriangleAlert,
    frame: 'border-criticality-medium',
    color: 'text-criticality-medium'
  },
  error: { icon: CircleAlert, frame: 'border-destructive', color: 'text-destructive' }
} as const

/** A message the user must notice. `error` is announced at once. */
export function Alert({
  className,
  tone = 'info',
  children,
  ...props
}: ComponentProps<'div'> & { tone?: keyof typeof tones }) {
  const { icon: Icon, frame, color } = tones[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'frame flex items-start gap-3 rounded-control bg-card px-4 py-3 text-body text-foreground',
        frame,
        className
      )}
      {...props}
    >
      <Icon aria-hidden strokeWidth={2.25} className={cn('mt-0.5 size-5 shrink-0', color)} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
