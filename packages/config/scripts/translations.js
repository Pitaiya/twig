import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const languages = ['pt-BR', 'en']
const skipped = new Set([
  'node_modules',
  'dist',
  'out',
  'release',
  'coverage',
  'storybook-static',
  '.git',
  '.turbo'
])

function localeFolders(folder) {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !skipped.has(entry.name))
    .flatMap((entry) => {
      const path = join(folder, entry.name)
      return entry.name === 'locales' ? [path] : localeFolders(path)
    })
}

function texts(value, prefix = '') {
  return Object.entries(value).flatMap(([key, child]) => {
    const name = prefix ? `${prefix}.${key}` : key
    return child !== null && typeof child === 'object' ? texts(child, name) : [[name, child]]
  })
}

/** Every translation folder must have the same non-empty keys in every language. */
export function findTranslationProblems(root) {
  return localeFolders(root)
    .sort()
    .flatMap((folder) => {
      const shown = relative(root, folder).split(sep).join('/')
      const problems = []
      const loaded = new Map()

      for (const language of languages) {
        const file = join(folder, `${language}.json`)
        if (!existsSync(file)) {
          problems.push(`${shown}: ${language}.json is missing`)
          continue
        }
        try {
          loaded.set(language, new Map(texts(JSON.parse(readFileSync(file, 'utf8')))))
        } catch (error) {
          problems.push(`${shown}: ${language}.json cannot be read (${error.message})`)
        }
      }

      for (const [language, entries] of loaded) {
        for (const [key, text] of entries) {
          if (typeof text !== 'string' || !text.trim()) {
            problems.push(`${shown}: "${key}" is empty in ${language}`)
          }
        }
        for (const [other, otherEntries] of loaded) {
          if (other === language) continue
          for (const key of entries.keys()) {
            if (!otherEntries.has(key)) problems.push(`${shown}: "${key}" is missing in ${other}`)
          }
        }
      }

      return problems
    })
}
