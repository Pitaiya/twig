// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { emptyDebtForm } from './debt'
import { clearDraft, hasContent, readDraft, writeDraft } from './draft'

describe('the draft of a new debt', () => {
  beforeEach(() => localStorage.clear())

  it('is kept per person and organization', () => {
    const form = { ...emptyDebtForm, kind: 'product' as const, title: 'Refunds' }
    writeDraft('Ana@x.dev', 'pitaiya', form)
    expect(readDraft('ana@x.dev', 'pitaiya')).toEqual(form)
    expect(readDraft('ana@x.dev', 'acme')).toEqual(emptyDebtForm)
    expect(readDraft('bia@x.dev', 'pitaiya')).toEqual(emptyDebtForm)
    clearDraft('ana@x.dev', 'pitaiya')
    expect(readDraft('ana@x.dev', 'pitaiya')).toEqual(emptyDebtForm)
  })

  it('forgets an empty form and survives what it did not write', () => {
    writeDraft('ana@x.dev', 'pitaiya', { ...emptyDebtForm, title: 'x' })
    writeDraft('ana@x.dev', 'pitaiya', emptyDebtForm)
    expect(localStorage.length).toBe(0)
    localStorage.setItem('twig:debt-draft:ana@x.dev:pitaiya', '{"title": 3, "kind": "code"')
    expect(readDraft('ana@x.dev', 'pitaiya')).toEqual(emptyDebtForm)
    localStorage.setItem('twig:debt-draft:ana@x.dev:pitaiya', '{"title": 3, "kind": "code"}')
    expect(readDraft('ana@x.dev', 'pitaiya')).toEqual({ ...emptyDebtForm, kind: 'code' })
    localStorage.setItem('twig:debt-draft:ana@x.dev:pitaiya', '"text"')
    expect(readDraft('ana@x.dev', 'pitaiya')).toEqual(emptyDebtForm)
  })

  it('knows when a form holds something', () => {
    expect(hasContent(emptyDebtForm)).toBe(false)
    expect(hasContent({ ...emptyDebtForm, description: ' ' })).toBe(false)
    expect(hasContent({ ...emptyDebtForm, services: 'web' })).toBe(true)
  })
})
