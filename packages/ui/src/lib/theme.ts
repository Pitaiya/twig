import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

/**
 * The identity only has a dark mode for now (see DESIGN.md), so every screen
 * starts dark and the apps show no toggle. When theme.css gets its light
 * values, bring back remembering the choice and following the system.
 */
const initialTheme: Theme = 'dark'

const paint = (theme: Theme) => document.documentElement.classList.toggle('dark', theme === 'dark')

/** Applies the theme to screens that have no toggle, like the login. */
export function applyStoredTheme(): void {
  paint(initialTheme)
}

/** The theme of the whole page. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  useEffect(() => {
    paint(theme)
  }, [theme])
  const toggle = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])
  return [theme, toggle]
}
