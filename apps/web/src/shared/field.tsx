import { cn, FieldBubble, Input, Label, Reveal, type InputProps } from '@twig/ui'
import { useId, type ReactNode } from 'react'

/**
 * A labelled input. With a hint, the hint sits below and turns into what is
 * wrong, in the same place (DESIGN.md › Formulários de criação); without one,
 * what is wrong shows in a feedback balloon.
 */
export function Field({
  label,
  invalid,
  hint,
  optional,
  prefix,
  ...props
}: InputProps & {
  label: string
  invalid?: string
  hint?: ReactNode
  optional?: string
  /** Fixed text before what the person types, such as `twig.app/`. */
  prefix?: string
}) {
  const id = useId()
  const described = hint !== undefined || invalid ? `${id}-note` : undefined
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {optional && <span className="ml-1 font-semibold text-muted-foreground">{optional}</span>}
      </Label>
      <div className="grid gap-1.5">
        <div className="relative">
          {prefix && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-body-sm text-muted-foreground"
            >
              {prefix}
            </span>
          )}
          <Input
            id={id}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={described}
            style={prefix ? { paddingLeft: `calc(${prefix.length}ch + 1rem)` } : undefined}
            {...props}
          />
        </div>
        {hint === undefined ? (
          <Reveal open={Boolean(invalid)}>
            <FieldBubble id={`${id}-note`}>{invalid}</FieldBubble>
          </Reveal>
        ) : (
          <p
            id={`${id}-note`}
            className={cn(
              'text-body-sm',
              invalid ? 'font-semibold text-destructive' : 'text-muted-foreground'
            )}
          >
            {invalid || hint}
          </p>
        )}
      </div>
    </div>
  )
}
