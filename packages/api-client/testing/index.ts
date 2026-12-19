// Fakes of the APIs, for the tests of the apps and the demonstration data of
// development builds. Never part of a production build.
export { apiUrls, createFakeApis, type FakeApis } from './apis'
export type { FakeContext } from './context'
export type { FakeDebts } from './debts'
export type { FakeIntegrations } from './integrations'
export { createFakeProvider, providerUrl, serveFakeProvider, type FakeProvider } from './provider'
export type { Routable } from './reply'
