import { describe, expect, it } from 'vitest'

import { cn } from './cn'

describe('joining class names', () => {
  it('keeps a size of the type scale next to a color', () => {
    expect(cn('text-label-sm text-foreground', 'text-success')).toBe('text-label-sm text-success')
    expect(cn('text-body-sm', 'text-muted-foreground')).toBe('text-body-sm text-muted-foreground')
  })

  it('lets a later size win over an earlier one', () => {
    expect(cn('text-body', 'text-caption')).toBe('text-caption')
  })
})
