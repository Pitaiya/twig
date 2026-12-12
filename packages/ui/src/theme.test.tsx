import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { ThemeToggle } from './components/theme-toggle'
import { applyStoredTheme } from './lib/theme'

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('ThemeToggle', () => {
  it('starts dark and switches the theme', async () => {
    render(<ThemeToggle label="Tema" />)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    await userEvent.click(screen.getByRole('button', { name: 'Tema' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    await userEvent.click(screen.getByRole('button', { name: 'Tema' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

describe('applyStoredTheme', () => {
  it('paints the page dark, the only identity for now', () => {
    localStorage.setItem('twig.theme', 'light')
    applyStoredTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

// The restyle must only touch theme.css, so no component names a color.
describe('colors come from the theme', () => {
  const repository = resolve(import.meta.dirname, '../../..')
  const literal = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(/i
  const palette =
    /\b(bg|text|border|ring|fill|stroke|from|to)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(-\d+)?\b/

  const sources = (folder: string): string[] =>
    readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
      const path = join(folder, entry.name)
      if (entry.isDirectory()) {
        return ['node_modules', 'dist', 'out', 'release', 'coverage'].includes(entry.name)
          ? []
          : sources(path)
      }
      return /\.tsx$/.test(entry.name) && !/\.test\.tsx$/.test(entry.name) ? [path] : []
    })

  it('in every component of the apps and packages', () => {
    const files = [...sources(join(repository, 'apps')), ...sources(join(repository, 'packages'))]
    expect(files.length).toBeGreaterThan(5)
    const offenders = files.filter((file) => {
      const source = readFileSync(file, 'utf8')
      return literal.test(source) || palette.test(source)
    })
    expect(offenders).toEqual([])
  })
})

describe('useShake', () => {
  it('plays the shake again on every failed attempt', async () => {
    const { useShake } = await import('./lib/shake')
    function Attempt() {
      const [field, shake] = useShake()
      return (
        <>
          <div ref={field} data-testid="field" />
          <button onClick={shake}>Tentar</button>
        </>
      )
    }
    render(<Attempt />)
    await userEvent.click(screen.getByRole('button', { name: 'Tentar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tentar' }))
    expect(screen.getByTestId('field').classList.contains('animate-shake')).toBe(true)
  })

  it('does nothing before the element exists', async () => {
    const { useShake } = await import('./lib/shake')
    let shake = () => {}
    function Detached() {
      ;[, shake] = useShake()
      return null
    }
    render(<Detached />)
    expect(() => shake()).not.toThrow()
  })
})
