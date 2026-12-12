export {
  acceptInvitation,
  createInvitation,
  createOrganization,
  getInvitation,
  listMembers,
  listOrganizations,
  removeMember
} from './generated/provider'
export type { InvitationPreview, Member, Organization, Role } from './generated/provider'
export type { Client as ProviderClient } from './generated/provider/client'

export {
  bulkDebts,
  createDebt,
  deleteDebt,
  getDebt,
  listDebts,
  summarizeDebts,
  updateDebt
} from './generated/debts'
export type {
  BulkRequest,
  BulkResult,
  Debt,
  DebtChange,
  DebtKind,
  DebtOrigin,
  DebtSummary,
  KanbanLink,
  DebtStatus,
  ListDebtsData,
  NewDebt,
  Severity
} from './generated/debts'
export type { Client as DebtsClient } from './generated/debts/client'

export {
  listGithubInstallations,
  listRepositories,
  requestGithubInstallation,
  updateRepositorySettings
} from './generated/integrations'
export type { GithubInstallation, Repository, RepositorySettings } from './generated/integrations'
export type { Client as IntegrationsClient } from './generated/integrations/client'

export { getOrganizationDocument, getOrganizationGraph } from './generated/context'
export type { OrganizationDocument, OrganizationGraph } from './generated/context'
export type { Client as ContextClient } from './generated/context/client'

export { answer, ApiError } from './answer'
export {
  createContextClient,
  createDebtsClient,
  createIntegrationsClient,
  createProviderClient,
  type ServiceClientOptions
} from './clients'
