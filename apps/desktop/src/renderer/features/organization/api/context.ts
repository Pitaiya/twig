import type { ContextClient, ProviderClient } from '@twig/api-client'
import { createContext } from 'react'

export interface OrganizationApis {
  provider: ProviderClient
  context: ContextClient
}

/** The clients the account reaches, or null where their addresses were not configured. */
export const OrganizationApiContext = createContext<OrganizationApis | null>(null)
