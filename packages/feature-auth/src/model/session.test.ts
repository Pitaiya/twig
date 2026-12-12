import { describe, expect, it } from 'vitest'

import { canUseOffline, OFFLINE_DAYS } from './session'

const day = 24 * 60 * 60 * 1000
const now = Date.parse('2026-12-02T12:00:00Z')
const verified = (ago: number) => ({ user: { email: 'a@b.dev' }, verifiedAt: now - ago })

describe('canUseOffline', () => {
  it('lasts seven days after the last online check', () => {
    expect(OFFLINE_DAYS).toBe(7)
    expect(canUseOffline(verified(0), now)).toBe(true)
    expect(canUseOffline(verified(7 * day), now)).toBe(true)
    expect(canUseOffline(verified(7 * day + 1), now)).toBe(false)
  })

  it('refuses a check dated in the future, as after turning the clock back', () => {
    expect(canUseOffline(verified(-day), now)).toBe(false)
  })
})
