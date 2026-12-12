import {
  siBitbucket,
  siDatadog,
  siDiscord,
  siGithub,
  siGitlab,
  siGoogle,
  siGooglechat,
  siJira,
  siLinear,
  siNotion,
  siPagerduty,
  siSentry,
  siTrello
} from 'simple-icons'

/** Brands the apps show, as single-color marks from Simple Icons. */
export const brands = {
  bitbucket: siBitbucket,
  datadog: siDatadog,
  discord: siDiscord,
  github: siGithub,
  gitlab: siGitlab,
  google: siGoogle,
  googlechat: siGooglechat,
  jira: siJira,
  linear: siLinear,
  notion: siNotion,
  pagerduty: siPagerduty,
  sentry: siSentry,
  trello: siTrello
} as const

export type Brand = keyof typeof brands
