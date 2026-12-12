import { defineConfig } from '@playwright/test'

const url = 'http://localhost:4317'

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: url,
    locale: 'pt-BR',
    // CI installs Chromium; a machine without it can name an installed browser.
    channel: process.env['TWIG_BROWSER_CHANNEL']
  },
  webServer: { command: 'pnpm run preview --outDir dist-e2e --port 4317 --strictPort', url }
})
