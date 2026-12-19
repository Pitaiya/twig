import { debtsResources } from '../features/debts'
import { integrationsResources } from '../features/integrations'
import { organizationsResources } from '../features/organizations'
import { settingsResources } from '../features/settings'
import { sharedResources } from '../shared/resources'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const appResources = {
  app: { 'pt-BR': ptBR, en },
  ...sharedResources,
  ...organizationsResources,
  ...debtsResources,
  ...integrationsResources,
  ...settingsResources
}
