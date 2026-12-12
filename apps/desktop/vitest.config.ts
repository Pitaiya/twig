import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/renderer/test-setup.ts'],
    testTimeout: 20_000,
    coverage: {
      include: ['src/renderer/features/*/model/**/*.ts', 'src/shared/**/*.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 }
    }
  }
})
