import { FlaskConical, Menu as MenuIcon } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { Logo } from './logo'
import { hiddenInRail } from './shell-classes'

export interface AppShellProps {
  /** Top of the sidebar: the organization switcher. Without it, the product name. */
  top?: ReactNode
  name?: string
  navigation?: ReactNode
  /** Bottom of the sidebar: notices and the person. */
  footer?: ReactNode
  /** The name in the bar on phones, next to the menu button. */
  title?: string
  /** Accessible name of the button that opens the sidebar on phones. */
  menuLabel?: string
  children: ReactNode
}

// DESIGN.md › Layout › Side navigation: 264px from 1024px, an icon rail of 72px
// down to 640px, and a drawer below that.
const phone = '(max-width: 639px)'

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(phone)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isPhone = () => typeof window.matchMedia === 'function' && window.matchMedia(phone).matches

/** A notice for development builds only, in the sidebar. */
export function DevNotice({ children }: { children: string }) {
  return (
    <p
      title={children}
      className="frame flex items-center gap-2 rounded-control border-dashed border-input px-3 py-2 text-caption font-semibold text-muted-foreground sm:max-lg:justify-center sm:max-lg:px-2"
    >
      <FlaskConical
        aria-hidden
        strokeWidth={2.25}
        className="size-4 shrink-0 text-criticality-medium"
      />
      <span className={cn('min-w-0', hiddenInRail)}>{children}</span>
    </p>
  )
}

/** The side navigation of both apps and the content next to it. */
export function AppShell({
  top,
  name,
  navigation,
  footer,
  title,
  menuLabel = 'Menu',
  children
}: AppShellProps) {
  const [open, setOpen] = useState(false)
  const onPhone = useSyncExternalStore(subscribe, isPhone, () => false)
  const sidebar = useRef<HTMLElement>(null)
  const bottom = footer

  useEffect(() => {
    if (!open) return
    sidebar.current?.querySelector<HTMLElement>('nav a')?.focus()
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])

  return (
    <div className="flex h-screen max-sm:flex-col">
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b-(length:--stroke) border-solid border-border bg-background px-4 py-2 sm:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label={menuLabel}
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <MenuIcon aria-hidden strokeWidth={2.25} />
        </Button>
        <span className="truncate text-title font-extrabold">{title ?? name}</span>
      </div>
      {open && (
        <div
          aria-hidden
          className="fixed inset-0 z-30 bg-overlay sm:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <header
        ref={sidebar}
        inert={onPhone && !open}
        // Following a link on a phone closes the drawer.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) setOpen(false)
        }}
        className={cn(
          'flex shrink-0 flex-col gap-4 border-r-(length:--stroke) border-solid border-border bg-background p-4',
          'lg:w-66 sm:max-lg:w-18 sm:max-lg:items-center sm:max-lg:px-2',
          'max-sm:fixed max-sm:inset-y-0 max-sm:left-0 max-sm:z-40 max-sm:w-70',
          open
            ? 'max-sm:translate-x-0 max-sm:transition-transform max-sm:duration-400 max-sm:ease-[cubic-bezier(0.16,1,0.3,1)]'
            : 'max-sm:-translate-x-full max-sm:transition-transform max-sm:duration-200 max-sm:ease-in'
        )}
      >
        {top ?? (name && <Logo name={name} />)}
        {navigation && <nav className="flex flex-col gap-1">{navigation}</nav>}
        {bottom && (
          <div className="mt-auto flex w-full flex-col gap-2 sm:max-lg:items-center">{bottom}</div>
        )}
      </header>
      <main className="min-w-0 flex-1 overflow-auto">{children}</main>
    </div>
  )
}
