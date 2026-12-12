import { useCallback, useRef } from 'react'

/**
 * DESIGN.md › Motion › Shake: a failed attempt shakes the element it is about.
 * Put the ref on that element and call `shake()`; it plays again on every call.
 * Reduced motion turns the animation off in the theme.
 */
export function useShake<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)
  const shake = useCallback(() => {
    const element = ref.current
    if (!element) return
    element.classList.remove('animate-shake')
    // Reading the layout restarts the animation when the class comes back.
    void element.offsetWidth
    element.classList.add('animate-shake')
  }, [])
  return [ref, shake] as const
}
