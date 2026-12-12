import { describe, expect, it } from 'vitest'

import { addEmails, emailProblem, invitationToken, splitEmails } from './invite'

describe('the e-mails of an invitation', () => {
  it('splits a pasted list and adds without repeats', () => {
    expect(splitEmails(' Ana@x.dev, bia@x.dev;\ncarla@x.dev  ')).toEqual([
      'ana@x.dev',
      'bia@x.dev',
      'carla@x.dev'
    ])
    expect(addEmails(['ana@x.dev'], 'ana@x.dev bia@x.dev')).toEqual(['ana@x.dev', 'bia@x.dev'])
  })

  it('says why an e-mail cannot be invited', () => {
    expect(emailProblem('ana@x.dev', [])).toBeNull()
    expect(emailProblem('ana@x', [])).toBe('invalid')
    expect(emailProblem('ana@x.dev', ['Ana@x.dev'])).toBe('member')
  })
})

describe('the token of an invitation', () => {
  it('reads the token or a link that carries it', () => {
    expect(invitationToken('  abc123 ')).toBe('abc123')
    expect(invitationToken('https://app.twig.dev/?invitation=abc123')).toBe('abc123')
    expect(invitationToken('https://app.twig.dev/')).toBe('')
    expect(invitationToken('two words')).toBe('')
  })
})
