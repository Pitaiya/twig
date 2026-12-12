import { z } from 'zod'

export const settingsTabs = ['profile', 'preferences', 'notifications', 'privacy'] as const
export type SettingsTab = (typeof settingsTabs)[number]

/** The tab of the settings. A wrong value is dropped, never an error. */
export const settingsSearch = z.object({
  tab: z.enum(settingsTabs).optional().catch(undefined)
})
export type SettingsSearch = z.infer<typeof settingsSearch>
