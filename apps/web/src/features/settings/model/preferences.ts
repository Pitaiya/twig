import { z } from 'zod'

// Choices kept in this browser until the account keeps them
// (docs/interface.md › Checklist).

export const notificationKinds = [
  'critical',
  'dueSoon',
  'overdue',
  'weekly',
  'organization'
] as const
export type NotificationKind = (typeof notificationKinds)[number]
export type Notifications = Record<NotificationKind, boolean>

export const defaultNotifications: Notifications = {
  critical: true,
  dueSoon: true,
  overdue: true,
  weekly: false,
  organization: true
}

// A choice stored wrong falls back to its default, alone.
const notificationsSchema = z.object({
  critical: z.boolean().catch(defaultNotifications.critical),
  dueSoon: z.boolean().catch(defaultNotifications.dueSoon),
  overdue: z.boolean().catch(defaultNotifications.overdue),
  weekly: z.boolean().catch(defaultNotifications.weekly),
  organization: z.boolean().catch(defaultNotifications.organization)
})

const key = (name: string, email: string) => `twig:${name}:${email.toLowerCase()}`

function read(name: string, email: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key(name, email)) ?? 'null')
  } catch {
    return null
  }
}

/** The e-mails a person wants, each one as they last chose it. */
export function readNotifications(email: string): Notifications {
  const stored = notificationsSchema.safeParse(read('notifications', email) ?? {})
  return stored.success ? stored.data : defaultNotifications
}

export function writeNotifications(email: string, notifications: Notifications) {
  localStorage.setItem(key('notifications', email), JSON.stringify(notifications))
}

/** A short name for the browser of a user agent, such as "Chrome no Windows". */
export function describeBrowser(agent: string): { browser: string; system: string } {
  const browser = /Edg\//.test(agent)
    ? 'Edge'
    : /Firefox\//.test(agent)
      ? 'Firefox'
      : /Chrome\//.test(agent)
        ? 'Chrome'
        : /Safari\//.test(agent)
          ? 'Safari'
          : ''
  const system = /Windows/.test(agent)
    ? 'Windows'
    : /Android/.test(agent)
      ? 'Android'
      : /iPhone|iPad/.test(agent)
        ? 'iOS'
        : /Mac OS X/.test(agent)
          ? 'macOS'
          : /Linux/.test(agent)
            ? 'Linux'
            : ''
  return { browser, system }
}
