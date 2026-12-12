import { createContext } from 'react'

export interface Unsaved {
  /** Tells how to know whether there is something to lose. Returns the undoing. */
  watch(check: () => boolean): () => void
  /** True when there is nothing to lose, or the person agrees to lose it. */
  confirmLeave(): Promise<boolean>
}

export const UnsavedContext = createContext<Unsaved | null>(null)
