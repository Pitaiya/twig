import { defineConfig } from '@playwright/test'

// Drives the built app: run the build first.
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: 1,
  reporter: 'list'
})
