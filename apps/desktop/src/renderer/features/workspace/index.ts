import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const workspaceResources = { workspace: { 'pt-BR': ptBR, en } }
export { useWorkspace } from './api/use-workspace'
export { OpenRepository } from './components/open-repository'
export { RepositoryList } from './components/repository-list'
