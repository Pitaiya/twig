import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The type scale of theme.css. Without it, tailwind-merge reads `text-body-sm`
// as a color and drops it when a color such as `text-success` comes after.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display',
        'heading',
        'title',
        'body',
        'body-sm',
        'field-label',
        'label',
        'label-sm',
        'caption'
      ]
    }
  }
})

/** Joins class names; a later Tailwind class wins over an earlier one. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
