import { Moon, Sun } from 'lucide-react'

import { useTheme } from '../lib/theme'
import { Button } from './button'

export function ThemeToggle({ label }: { label: string }) {
  const [theme, toggle] = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <Button variant="ghost" size="icon" aria-label={label} title={label} onClick={toggle}>
      <Icon className="size-4" aria-hidden />
    </Button>
  )
}
