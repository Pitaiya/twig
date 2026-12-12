import type { IntegrationsClient } from '@twig/api-client'
import { createContext } from 'react'

/** The client of ms-integrations, or null where no address was configured. */
export const IntegrationsContext = createContext<IntegrationsClient | null>(null)
