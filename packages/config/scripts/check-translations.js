import { resolve } from 'node:path'

import { findTranslationProblems } from './translations.js'

const root = resolve(import.meta.dirname, '../../..')
const problems = findTranslationProblems(root)

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('Translations are complete.')
