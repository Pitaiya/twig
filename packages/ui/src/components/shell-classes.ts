import { cn } from '../lib/cn'

// The classes the pieces of the app shell share with the apps that fill it.

/** Hidden while the sidebar is an icon rail. */
export const hiddenInRail = 'sm:max-lg:hidden'

/**
 * Classes of a link in the side navigation (DESIGN.md › Side navigation): the
 * current page, marked by the router with `aria-current`, gets the surface, the
 * outline and a pink icon, so it never looks like a hovered item. In the icon
 * rail only the icon shows, and `data-tip` names it on hover.
 */
export const navigationLink = cn(
  'frame relative flex h-10 items-center gap-2 rounded-control border-transparent px-3 text-label font-extrabold text-muted-foreground transition-colors hover:bg-card hover:text-foreground [&_svg]:size-5 [&_svg]:shrink-0',
  'aria-[current=page]:border-border aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:[&_svg]:text-primary-text',
  'sm:max-lg:h-11 sm:max-lg:w-12 sm:max-lg:justify-center sm:max-lg:px-0',
  'sm:max-lg:hover:after:frame sm:max-lg:hover:after:absolute sm:max-lg:hover:after:top-1/2 sm:max-lg:hover:after:left-[calc(100%+8px)] sm:max-lg:hover:after:z-50 sm:max-lg:hover:after:-translate-y-1/2 sm:max-lg:hover:after:rounded-sm sm:max-lg:hover:after:border-border sm:max-lg:hover:after:bg-popover sm:max-lg:hover:after:px-2.5 sm:max-lg:hover:after:py-1.5 sm:max-lg:hover:after:text-body-sm sm:max-lg:hover:after:font-semibold sm:max-lg:hover:after:whitespace-nowrap sm:max-lg:hover:after:text-foreground sm:max-lg:hover:after:content-[attr(data-tip)]'
)

/** The text of a navigation link: it gives way to the icon in the rail. */
export const navigationLabel = 'min-w-0 flex-1 truncate sm:max-lg:sr-only'

/**
 * The switcher at the top and the person at the bottom: a flat row that takes
 * the surface and the outline on hover and while its menu is open.
 */
export const sidebarButton =
  'frame flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control border-transparent bg-transparent px-2.5 py-1.5 text-left text-foreground transition-colors hover:border-border hover:bg-card data-[state=open]:border-border data-[state=open]:bg-card sm:max-lg:w-12 sm:max-lg:justify-center sm:max-lg:px-0'
