import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'electron-vite'
import type { Plugin } from 'vite'

/**
 * Lets the page reach the APIs of the account, and nothing else: their origins
 * join the connect-src of the content security policy.
 */
function apiOrigins(env: Record<string, string>): Plugin {
  const origins = ['VITE_PROVIDER_URL', 'VITE_CONTEXT_URL']
    .map((name) => env[name])
    .filter((url): url is string => Boolean(url))
    .map((url) => ` ${new URL(url).origin}`)
    .join('')
  return {
    name: 'twig-api-origins',
    transformIndexHtml: (html) => html.replaceAll('%API_ORIGINS%', origins)
  }
}

// Main and preload are bundled with their dependencies: the package carries no
// node_modules, and a sandboxed preload cannot require them anyway.
export default defineConfig(({ mode }) => ({
  main: { build: { externalizeDeps: false } },
  preload: { build: { externalizeDeps: false } },
  renderer: (() => {
    // The real configuration sits in `.env.local` at the root. End to end builds
    // read a made up one instead, so they never reach a real project.
    const envDir = resolve(
      __dirname,
      mode === 'e2e' ? '../../packages/feature-auth/testing' : '../..'
    )
    return {
      envDir,
      plugins: [react(), tailwindcss(), apiOrigins(loadEnv(mode, envDir, 'VITE_'))]
    }
  })()
}))
