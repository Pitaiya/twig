import { z } from 'zod'

export const sessionSchema = z.object({
  user: z.object({ email: z.string() }),
  /** When the session was last confirmed online, in epoch milliseconds. */
  verifiedAt: z.number()
})

export type Session = z.infer<typeof sessionSchema>

export const OFFLINE_DAYS = 7

const offlineMilliseconds = OFFLINE_DAYS * 24 * 60 * 60 * 1000

/** Whether a remembered session may open the app without a connection. */
export function canUseOffline(session: Session, now: number): boolean {
  const age = now - session.verifiedAt
  return age >= 0 && age <= offlineMilliseconds
}
