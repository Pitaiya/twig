import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const organizationResources = { organization: { 'pt-BR': ptBR, en } }
export { OrganizationApiContext, type OrganizationApis } from './api/context'
export { useOrganizationDocument, useOrganizationGraph, useOrganizations } from './api/organization'
export { OrganizationSummary } from './components/organization-summary'
export { SourcePicker } from './components/source-picker'
export { shortCommit } from './model/graph'
