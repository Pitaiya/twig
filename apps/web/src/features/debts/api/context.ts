import type { DebtsClient } from '@twig/api-client'
import { createContext } from 'react'

/** The client of ms-debt-manager, or null where no address was configured. */
export const DebtsContext = createContext<DebtsClient | null>(null)
