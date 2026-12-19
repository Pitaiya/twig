import type { Organization } from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import { Button, EmptyState, Skeleton } from '@twig/ui'
import { Building2, Plus, Ticket } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { AcceptInvitationDialog, CreateOrganizationDialog } from '../features/organizations'
import { LoadError, Unconfigured } from '../shared/failure'
import { Page } from '../shared/page'
import {
  useCurrentOrganization,
  useHasProvider,
  useInvitePeople,
  useSelectOrganization
} from './current-organization'

interface Props {
  /** The title of the page while there is no organization to show. */
  title: string
  children: (organization: Organization) => ReactNode
}

function NoOrganization() {
  const { t } = useTranslation('organizations')
  const select = useSelectOrganization()
  const invitePeople = useInvitePeople()
  const [dialog, setDialog] = useState<'create' | 'accept' | null>(null)
  return (
    <>
      <EmptyState
        framed
        size="section"
        icon={Building2}
        title={t('none.title')}
        description={t('none.description')}
        action={
          <span className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => setDialog('create')}>
              <Plus aria-hidden strokeWidth={2.25} />
              {t('create.open')}
            </Button>
            <Button variant="secondary" onClick={() => setDialog('accept')}>
              <Ticket aria-hidden strokeWidth={2.25} />
              {t('accept.open')}
            </Button>
          </span>
        }
      />
      <CreateOrganizationDialog
        open={dialog === 'create'}
        onOpenChange={(open) => setDialog(open ? 'create' : null)}
        onCreated={select}
        onInvite={invitePeople}
      />
      <AcceptInvitationDialog
        open={dialog === 'accept'}
        onOpenChange={(open) => setDialog(open ? 'accept' : null)}
        onJoined={select}
      />
    </>
  )
}

function Scope({ title, children }: Props) {
  const { organizations, current } = useCurrentOrganization()
  if (organizations.isPending) {
    return (
      <Page title={title}>
        <span className="sr-only" role="status">
          {title}
        </span>
        <Skeleton className="h-64 animate-pulse rounded-box" />
      </Page>
    )
  }
  if (organizations.isError) {
    return (
      <Page title={title}>
        <LoadError
          error={organizations.error}
          what="organizations"
          onRetry={() => void organizations.refetch()}
        />
      </Page>
    )
  }
  if (!current) {
    return (
      <Page title={title}>
        <NoOrganization />
      </Page>
    )
  }
  // Remounted per organization, so nothing of the previous one stays on screen.
  return <div key={current.id}>{children(current)}</div>
}

/** A page about the organization chosen in the address, or what stands in its way. */
export function OrganizationScope(props: Props) {
  const hasProvider = useHasProvider()
  if (!hasProvider) {
    return (
      <Page title={props.title}>
        <Unconfigured service="ms-provider" what="organizations" />
      </Page>
    )
  }
  return <Scope {...props} />
}
