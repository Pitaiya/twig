import type { ReactNode } from 'react'

/** A page of the app: the title, an optional line below it and actions on the right. */
export function Page({
  title,
  subtitle,
  actions,
  lead,
  children
}: {
  title?: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  /** Something before the title, such as a way back. */
  lead?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mx-auto grid w-full min-w-0 max-w-280 grid-cols-[minmax(0,1fr)] gap-6 p-8 max-lg:p-6 max-sm:p-4">
      {lead}
      {title && (
        <header className="flex flex-wrap items-start justify-between gap-4 max-sm:flex-col">
          <div className="min-w-0">
            <h1 className="text-heading font-extrabold">{title}</h1>
            {subtitle && <p className="mt-1 text-body text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

/** A block of settings: title and description on the left, controls on the right. */
export function Section({
  title,
  description,
  children
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)] gap-6 border-t-(length:--stroke) border-solid border-border py-6 first:border-t-0 first:pt-0 max-lg:grid-cols-[minmax(0,1fr)] max-lg:gap-4">
      <div>
        <h2 className="text-title font-extrabold">{title}</h2>
        {description && <p className="mt-1 text-body-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  )
}

/** Rows inside a bordered box, such as the switches of notifications. */
export function Rows({ danger = false, children }: { danger?: boolean; children: ReactNode }) {
  return (
    <div
      className={
        danger
          ? 'frame flex flex-col rounded-box border-destructive/45 bg-card [&>*+*]:border-t-(length:--stroke) [&>*+*]:border-solid [&>*+*]:border-border'
          : 'frame flex flex-col rounded-box border-border bg-card [&>*+*]:border-t-(length:--stroke) [&>*+*]:border-solid [&>*+*]:border-border'
      }
    >
      {children}
    </div>
  )
}

/** One row: an icon, a title with a line below it, and a control at the end. */
export function Row({
  icon,
  title,
  description,
  children,
  as: Element = 'div',
  htmlFor
}: {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  as?: 'div' | 'label'
  htmlFor?: string
}) {
  return (
    <Element
      className="flex items-center gap-3 px-4 py-3.5 max-sm:flex-wrap [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"
      {...(Element === 'label' && htmlFor ? { htmlFor } : {})}
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="text-label leading-snug font-bold">{title}</strong>
        {description && <span className="text-body-sm text-muted-foreground">{description}</span>}
      </span>
      {children}
    </Element>
  )
}
