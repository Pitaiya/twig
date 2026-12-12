// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import {
  defaultNotifications,
  describeBrowser,
  readNotifications,
  writeNotifications
} from './preferences'

beforeEach(() => localStorage.clear())

describe('the e-mails a person wants', () => {
  it('starts from the defaults and keeps each person apart', () => {
    expect(readNotifications('ana@pitaiya.dev')).toEqual(defaultNotifications)
    writeNotifications('Ana@Pitaiya.dev', { ...defaultNotifications, weekly: true })
    expect(readNotifications('ana@pitaiya.dev').weekly).toBe(true)
    expect(readNotifications('bruno@pitaiya.dev').weekly).toBe(false)
  })

  it('mends what was stored wrong, one choice at a time', () => {
    localStorage.setItem('twig:notifications:ana@pitaiya.dev', '{"critical":false,"weekly":"yes"}')
    expect(readNotifications('ana@pitaiya.dev')).toEqual({
      ...defaultNotifications,
      critical: false
    })
    localStorage.setItem('twig:notifications:ana@pitaiya.dev', 'not json')
    expect(readNotifications('ana@pitaiya.dev')).toEqual(defaultNotifications)
  })
})

describe('the name of a browser', () => {
  it.each([
    [
      'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      'Chrome',
      'Windows'
    ],
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36 Edg/131.0', 'Edge', 'Windows'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Version/17 Safari/605.1', 'Safari', 'macOS'],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Firefox/133.0', 'Firefox', 'Linux'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1', 'Safari', 'iOS'],
    ['Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36', 'Chrome', 'Android'],
    ['curl/8.0', '', '']
  ])('reads %s', (agent, browser, system) => {
    expect(describeBrowser(agent)).toEqual({ browser, system })
  })
})
