/** A YYYY-MM-DD date as the person writes dates. */
export const showDate = (date: string, language: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(language)

/** A moment as the person writes dates. */
export const showMoment = (moment: string, language: string) =>
  new Date(moment).toLocaleDateString(language)
