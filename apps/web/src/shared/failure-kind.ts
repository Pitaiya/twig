import { ApiError } from '@twig/api-client'

export type FailureKind = 'offline' | 'server' | 'session'

/**
 * What kind of failure an error is. The person never reads the technical
 * detail (DESIGN.md › Voice: never show the insides of the system).
 */
export function kindOf(error: Error): FailureKind {
  if (!(error instanceof ApiError)) return 'offline'
  return error.status === 401 ? 'session' : 'server'
}
