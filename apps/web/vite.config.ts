import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // The real configuration sits in `.env.local` at the root. End to end builds
  // read a made up one instead, so they never reach a real project.
  envDir: folder(mode === 'e2e' ? '../../packages/feature-auth/testing' : '../..'),
  test: {
    // `e2e/` belongs to Playwright.
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    // The page tests drive the whole app, and the check runs every package at once.
    testTimeout: 15000,
    coverage: {
      include: ['src/**/model/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 }
    }
  }
}))
