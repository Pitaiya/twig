import type { SimpleIcon } from 'simple-icons'

import { brands, type Brand } from '../lib/brands'
import { cn } from '../lib/cn'

/**
 * A brand mark drawn in the current text color, so it sits beside lucide icons
 * without breaking their look. Size it like an icon (`size-5`).
 */
export function BrandIcon({ brand, className }: { brand: Brand; className?: string }) {
  const icon: SimpleIcon = brands[brand]
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
      fill="currentColor"
      className={cn('size-5 shrink-0', className)}
    >
      <path d={icon.path} />
    </svg>
  )
}
