import './editor.css'

import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { openVisual, type VisualSession } from './visual-session'

export interface VisualSurfaceProps {
  /** Read when the surface opens; give it a new key to open another text. */
  body: string
  label: string
  /** The editor once it is open, and null when it goes away. */
  onSession: (session: VisualSession | null) => void
  onChange: () => void
  onUnavailable: () => void
  readOnly?: boolean
}

/** A document body, formatted, and editable unless `readOnly`. */
export function VisualSurface(props: VisualSurfaceProps) {
  const root = useRef<HTMLDivElement>(null)
  const [initial] = useState(props.body)
  const changed = useEffectEvent(() => props.onChange())

  const open = useEffectEvent((host: HTMLElement) =>
    openVisual(host, initial, {
      label: props.label,
      onChange: changed,
      readOnly: props.readOnly
    }).catch(() => null)
  )
  const keep = useEffectEvent((opened: VisualSession | null) => {
    props.onSession(opened)
    if (!opened) props.onUnavailable()
  })
  const forget = useEffectEvent(() => props.onSession(null))

  useEffect(() => {
    const host = document.createElement('div')
    root.current?.append(host)
    let session: VisualSession | null = null
    let stale = false
    void open(host).then((opened) => {
      if (stale) return opened?.destroy()
      session = opened
      keep(opened)
      return undefined
    })
    return () => {
      stale = true
      if (session) forget()
      void session?.destroy()
      host.remove()
    }
  }, [])

  return <div ref={root} className="markdown" />
}
