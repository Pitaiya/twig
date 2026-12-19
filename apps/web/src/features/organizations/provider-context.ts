import type { ProviderClient } from '@twig/api-client'
import { createContext } from 'react'

/** The client of ms-provider, or null where no address was configured. */
export const ProviderContext = createContext<ProviderClient | null>(null)
