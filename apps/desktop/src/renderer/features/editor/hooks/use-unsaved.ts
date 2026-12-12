import { useContext } from 'react'

import { UnsavedContext } from './unsaved-context'

export function useUnsaved() {
  const unsaved = useContext(UnsavedContext)
  if (!unsaved) throw new Error('UnsavedProvider is missing')
  return unsaved
}
