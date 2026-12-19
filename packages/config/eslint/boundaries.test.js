import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import { boundaries } from './boundaries.js'

RuleTester.describe = describe
RuleTester.it = it

const root = process.platform === 'win32' ? 'C:/repo' : '/repo'
const at = (path) => `${root}/${path}`
const options = [{ root }]

const ok = (filename, code) => ({ filename: at(filename), code, options })
const bad = (filename, code, messageId) => ({
  filename: at(filename),
  code,
  options,
  errors: [{ messageId }]
})

new RuleTester().run('boundaries', boundaries, {
  valid: [
    // tests run in Node, so they may read files; they never reach the bundle
    ok('apps/desktop/src/renderer/features/editor/editor.test.ts', "import x from 'node:fs'"),
    // an app composes packages
    ok('apps/web/src/main.tsx', "import { Button } from '@twig/ui'"),
    // routes and pages put features together through their entry
    ok('apps/web/src/app/router.tsx', "import { Debts } from '../features/debts'"),
    ok('apps/web/src/app/router.tsx', "import { Debts } from '../features/debts/index'"),
    // inside a feature anything of that feature is reachable
    ok('apps/web/src/features/debts/components/table.tsx', "import { sum } from '../model/sum'"),
    ok('apps/web/src/features/debts/index.ts', "export { Table } from './components/table'"),
    // a feature package may use ui and base packages
    ok('packages/feature-auth/src/login.tsx', "import { Button } from '@twig/ui'"),
    ok('packages/feature-auth/src/login.tsx', "import { x } from '@twig/i18n'"),
    ok('packages/ui/src/button.tsx', "import { cn } from './cn'"),
    ok('packages/ui/src/button.tsx', "import { cva } from 'class-variance-authority'"),
    // the Electron processes share types only through shared/
    ok('apps/desktop/src/renderer/main.tsx', "import x from '../shared/api'"),
    ok('apps/desktop/src/main/index.ts', "import { join } from 'node:path'")
  ],
  invalid: [
    bad('apps/web/src/main.tsx', "import x from '@twig/desktop'", 'appToApp'),
    bad('apps/web/src/main.tsx', "import x from '../../desktop/src/shared/api'", 'appToApp'),
    bad('packages/ui/src/button.tsx', "import x from '@twig/web'", 'packageToApp'),
    bad(
      'packages/knowledge/src/a.ts',
      "import x from '../../../apps/web/src/main'",
      'packageToApp'
    ),
    bad(
      'packages/feature-auth/src/a.ts',
      "import x from '@twig/feature-billing'",
      'featureToFeature'
    ),
    bad('packages/ui/src/button.tsx', "import x from '@twig/feature-auth'", 'uiDependency'),
    bad('packages/ui/src/button.tsx', "import x from '@twig/knowledge'", 'uiDependency'),
    bad('packages/knowledge/src/a.ts', "import x from '../../ui/src/cn'", 'relativeAcrossPackages'),
    bad(
      'apps/web/src/main.tsx',
      "import x from '../../../packages/ui/src/cn'",
      'relativeAcrossPackages'
    ),
    bad(
      'apps/web/src/features/debts/api/a.ts',
      "import x from '../../integrations'",
      'appFeatureToFeature'
    ),
    bad(
      'apps/web/src/app/router.tsx',
      "import x from '../features/debts/model/sum'",
      'featureInternals'
    ),
    bad(
      'apps/web/src/app/router.tsx',
      "export * from '../features/debts/model/sum'",
      'featureInternals'
    ),
    bad(
      'apps/web/src/app/router.tsx',
      "const x = import('../features/debts/model/sum')",
      'featureInternals'
    ),
    bad('apps/desktop/src/renderer/main.tsx', "import x from 'electron'", 'rendererNative'),
    bad('apps/desktop/src/renderer/main.tsx', "import x from 'node:fs'", 'rendererNative'),
    bad('apps/desktop/src/renderer/main.tsx', "import x from '../main/window'", 'processBoundary'),
    bad('apps/desktop/src/main/index.ts', "import x from '../renderer/main'", 'processBoundary'),
    bad('apps/desktop/src/shared/api.ts', "import x from '../main/window'", 'processBoundary')
  ]
})
