/** The web configuration of a Firebase project. None of it is secret. */
export interface FirebaseConfig {
  apiKey: string
  authDomain: string
  projectId: string
  appId: string
}

const variables: Record<keyof FirebaseConfig, string> = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  appId: 'VITE_FIREBASE_APP_ID'
}

/**
 * Reads the configuration from the environment of the build. Null when there is
 * none at all; half a configuration is a mistake and is refused.
 */
export function readFirebaseConfig(env: Record<string, unknown>): FirebaseConfig | null {
  const entries = Object.entries(variables).map(([field, variable]) => {
    const value = env[variable]
    return { field, variable, value: typeof value === 'string' ? value : '' }
  })
  const missing = entries.filter((entry) => entry.value === '')
  if (missing.length === entries.length) return null
  if (missing.length > 0) {
    const names = missing.map((entry) => entry.variable).join(', ')
    throw new Error(`The Firebase configuration is incomplete. Missing: ${names}`)
  }
  return Object.fromEntries(
    entries.map(({ field, value }) => [field, value])
  ) as unknown as FirebaseConfig
}
