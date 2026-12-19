import { readFirebaseConfig } from '../model/firebase-config'
import type { AuthGateway } from '../model/gateway'
import { createDevGateway } from './dev-gateway'
import { createFirebaseGateway } from './firebase-gateway'
import { googlePopup } from './google-popup'

/** The login of this build: Firebase when configured, else the announced fake. */
export function createGateway(
  env: Record<string, unknown>,
  { google = false }: { google?: boolean } = {}
): AuthGateway {
  const config = readFirebaseConfig(env)
  if (!config) return createDevGateway()
  return createFirebaseGateway(config, { google: google ? googlePopup : undefined })
}
