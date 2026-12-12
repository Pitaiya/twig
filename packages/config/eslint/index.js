import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import { boundaries } from './boundaries.js'
import { kebabFilename } from './filenames.js'

const twig = { rules: { boundaries, 'kebab-filename': kebabFilename } }

/** The flat config of the repository. `root` is the repository folder. */
export function twigConfig(root) {
  return tseslint.config(
    {
      ignores: [
        '**/node_modules/**',
        '**/dist/**',
        '**/dist-e2e/**',
        '**/out/**',
        '**/release/**',
        '**/coverage/**',
        '**/storybook-static/**',
        '**/playwright-report/**',
        '**/test-results/**',
        '**/.turbo/**',
        '**/.contracts/**',
        '**/src/generated/**'
      ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: ['**/*.{js,mjs,cjs,ts,tsx}'],
      languageOptions: { globals: { ...globals.browser, ...globals.node } },
      plugins: { twig },
      rules: {
        'twig/boundaries': ['error', { root }],
        'twig/kebab-filename': 'error',
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/consistent-type-imports': 'error',
        'no-restricted-syntax': [
          'error',
          { selector: 'ExportDefaultDeclaration', message: 'Use a named export.' },
          { selector: 'ExportAllDeclaration', message: 'List what is exported instead of using *.' }
        ]
      }
    },
    {
      // TypeScript already reports undefined names.
      files: ['**/*.{ts,tsx}'],
      rules: { 'no-undef': 'off' }
    },
    {
      files: ['**/*.tsx'],
      plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
      rules: {
        ...reactHooks.configs.recommended.rules,
        'react-refresh/only-export-components': ['error', { allowConstantExport: true }]
      }
    },
    {
      // Tools that require a default export.
      files: [
        '**/*.config.{js,mjs,ts}',
        '**/*.stories.tsx',
        '**/.storybook/**',
        '**/eslint/index.js'
      ],
      rules: { 'no-restricted-syntax': 'off', 'react-refresh/only-export-components': 'off' }
    },
    prettier
  )
}
