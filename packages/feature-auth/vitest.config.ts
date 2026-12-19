import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import { defineConfig } from 'vitest/config'

// Tests run the browser build of Firebase, the one the apps ship. Vitest would
// pick the build for Node, which holds on to the real network.
const fromFirebase = createRequire(createRequire(import.meta.url).resolve('firebase/package.json'))
const firebaseAuth = join(dirname(fromFirebase.resolve('@firebase/auth')), '../esm/index.js')

export default defineConfig({
  resolve: { alias: { '@firebase/auth': firebaseAuth } },
  test: {
    environment: 'jsdom',
    // The check runs every package at once; the login flows take longer then.
    testTimeout: 15000,
    server: { deps: { inline: [/firebase/] } },
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/index.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 }
    }
  }
})
