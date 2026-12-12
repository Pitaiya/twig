import { Tooltip as Primitive } from 'radix-ui'
import type { ReactNode } from 'react'

/** Wrap the app once so tooltips share the 400ms delay. */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return <Primitive.Provider delayDuration={400}>{children}</Primitive.Provider>
}

/** DESIGN.md › Tooltip: above the element, no arrow, optional shortcut. */
export function Tooltip({
  content,
  shortcut,
  children
}: {
  content: ReactNode
  shortcut?: ReactNode
  children: ReactNode
}) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>{children}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          side="top"
          sideOffset={8}
          collisionPadding={8}
          className="frame z-50 flex items-center gap-2 rounded-sm border-border bg-popover px-2.5 py-1.5 text-body-sm font-medium text-foreground"
        >
          {content}
          {shortcut}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
