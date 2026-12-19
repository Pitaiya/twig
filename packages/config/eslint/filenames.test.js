import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import { kebabFilename } from './filenames.js'

RuleTester.describe = describe
RuleTester.it = it

const file = (filename) => ({ filename, code: 'const a = 1' })
const wrong = (filename) => ({ ...file(filename), errors: [{ messageId: 'kebab' }] })

new RuleTester().run('kebab-filename', kebabFilename, {
  valid: [
    file('/repo/src/debt-table.tsx'),
    file('/repo/src/index.ts'),
    file('/repo/src/button.stories.tsx'),
    file('/repo/src/env.d.ts'),
    file('/repo/electron.vite.config.ts'),
    file('/repo/eslint.config.mjs'),
    file('/repo/src/v2-parser.test.ts')
  ],
  invalid: [
    wrong('/repo/src/DebtTable.tsx'),
    wrong('/repo/src/debt_table.ts'),
    wrong('/repo/src/useThing.ts')
  ]
})
