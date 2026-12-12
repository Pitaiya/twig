import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { findTranslationProblems } from './translations.js'

let root
afterEach(() => rmSync(root, { recursive: true, force: true }))

function repo(files) {
  root = mkdtempSync(join(tmpdir(), 'twig-i18n-'))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true })
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content))
  }
  return root
}

const folder = 'apps/web/src/features/debts/locales'

describe('findTranslationProblems', () => {
  it('accepts matching keys, including nested ones', () => {
    const dir = repo({
      [`${folder}/pt-BR.json`]: { title: 'Débitos', table: { empty: 'Nada' } },
      [`${folder}/en.json`]: { title: 'Debts', table: { empty: 'Nothing' } }
    })
    expect(findTranslationProblems(dir)).toEqual([])
  })

  it('reports a key missing in either language', () => {
    const dir = repo({
      [`${folder}/pt-BR.json`]: { a: 'a', only: 'x' },
      [`${folder}/en.json`]: { a: 'a', table: { other: 'y' } }
    })
    expect(findTranslationProblems(dir)).toEqual([
      `${folder}: "only" is missing in en`,
      `${folder}: "table.other" is missing in pt-BR`
    ])
  })

  it('reports a missing language, empty text and broken JSON', () => {
    const dir = repo({
      [`${folder}/pt-BR.json`]: { a: ' ' },
      'packages/x/src/locales/pt-BR.json': '{',
      'packages/x/src/locales/en.json': {}
    })
    const problems = findTranslationProblems(dir)
    expect(problems).toContain(`${folder}: en.json is missing`)
    expect(problems).toContain(`${folder}: "a" is empty in pt-BR`)
    expect(
      problems.some((p) => p.startsWith('packages/x/src/locales: pt-BR.json cannot be read'))
    ).toBe(true)
  })

  it('ignores dependencies and build folders', () => {
    const dir = repo({ 'apps/web/node_modules/y/locales/pt-BR.json': { a: 'a' } })
    expect(findTranslationProblems(dir)).toEqual([])
  })
})
