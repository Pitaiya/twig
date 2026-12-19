import { describe, expect, it } from 'vitest'

import { isExternalLink } from './security'

describe('isExternalLink', () => {
  it('accepts web and mail links', () => {
    for (const url of ['https://example.com/a', 'http://example.com', 'mailto:a@example.com']) {
      expect(isExternalLink(url)).toBe(true)
    }
  })

  it('refuses everything the system could execute or read', () => {
    for (const url of [
      'file:///C:/Windows/System32/calc.exe',
      'javascript:alert(1)',
      'data:text/html,hi',
      'smb://host/share',
      'ms-msdt:something',
      '../relative.md',
      ''
    ]) {
      expect(isExternalLink(url)).toBe(false)
    }
  })
})
