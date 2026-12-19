import { createContext, useContext } from 'react'

export const ComingSoonContext = createContext<((text: string) => void) | null>(null)

/** Tells the person that a path is not ready yet. Use inside `ComingSoon`. */
export function useComingSoon() {
  const announce = useContext(ComingSoonContext)
  if (!announce) throw new Error('useComingSoon must be used inside ComingSoon')
  return announce
}
