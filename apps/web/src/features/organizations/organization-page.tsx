import type { Organization } from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogActions,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@twig/ui'
import { BadgeCheck, Copy, Hourglass } from 'lucide-react'
import { useId, useState } from 'react'

import { Failure } from '../../shared/failure'
import { useNotify, useSoon } from '../../shared/notify'
import { Page, Row, Rows, Section } from '../../shared/page'
import { useMembers, useRemoveMember } from './api'
import { MembersTable } from './members-table'

export type OrganizationTab = 'general' | 'members'

function General({ organization }: { organization: Organization }) {
  const { t } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const soon = useSoon()
  const id = useId()
  const email = useAuth().session?.user.email ?? ''
  const remove = useRemoveMember(organization.id)
  const me = useMembers(organization.id).data?.find(
    (member) => member.email.toLowerCase() === email.toLowerCase()
  )
  const [leaving, setLeaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirm, setConfirm] = useState('')
  const owner = organization.role === 'owner'
  const names = { organization: organization.name, id: organization.id }

  return (
    <div>
      <Section title={t('general.identity')} description={t('general.identityAbout')}>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-name`}>{t('general.name')}</Label>
          <Input id={`${id}-name`} defaultValue={organization.name} readOnly={!owner} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-id`}>{t('general.id')}</Label>
          <div className="flex gap-2 max-sm:flex-col">
            <Input
              id={`${id}-id`}
              value={organization.id}
              readOnly
              className="font-mono text-body-sm"
            />
            <Button
              variant="secondary"
              aria-label={t('general.copyId')}
              onClick={() => {
                void navigator.clipboard?.writeText(organization.id)
                notify(t('general.idCopied'))
              }}
            >
              <Copy aria-hidden strokeWidth={2.25} />
              {shared('copy')}
            </Button>
          </div>
          <span className="text-body-sm text-muted-foreground">{t('general.idHint')}</span>
        </div>
        {owner && (
          <div>
            <Button onClick={() => soon('renameOrganization')}>{shared('save')}</Button>
          </div>
        )}
      </Section>
      <Section title={t('general.status')} description={t('general.statusAbout')}>
        <Rows>
          {organization.active ? (
            <Row
              icon={<BadgeCheck aria-hidden strokeWidth={2.25} />}
              title={t('general.active')}
              description={t('general.activeAbout')}
            >
              <Badge tone="low">{t('general.active')}</Badge>
            </Row>
          ) : (
            <Row
              icon={<Hourglass aria-hidden strokeWidth={2.25} />}
              title={t('waiting')}
              description={t('general.waitingAbout')}
            >
              <Badge tone="medium">{t('switcher.pending')}</Badge>
            </Row>
          )}
        </Rows>
      </Section>
      <Section title={t('general.danger')} description={t('general.dangerAbout')}>
        <Failure error={remove.error} known={{ 409: t('members.lastOwner') }} />
        <Rows danger>
          <Row title={t('general.leave')} description={t('general.leaveAbout')}>
            <Button
              variant="secondary"
              size="sm"
              className="text-destructive"
              disabled={!me}
              onClick={() => setLeaving(true)}
            >
              {t('general.leaveAction')}
            </Button>
          </Row>
          {owner && (
            <Row title={t('general.delete')} description={t('general.deleteAbout')}>
              <Button
                variant="secondary"
                size="sm"
                className="text-destructive"
                onClick={() => setDeleting(true)}
              >
                {t('general.deleteAction')}
              </Button>
            </Row>
          )}
        </Rows>
      </Section>

      <Dialog
        open={leaving}
        onOpenChange={setLeaving}
        title={t('members.leaveTitle', names)}
        description={t('members.leaveDescription')}
      >
        <DialogActions>
          <Button variant="secondary" onClick={() => setLeaving(false)}>
            {shared('cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setLeaving(false)
              if (me) remove.mutate(me, { onSuccess: () => notify(t('members.left', names)) })
            }}
          >
            {t('general.leave')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={deleting}
        onOpenChange={(open) => {
          setDeleting(open)
          setConfirm('')
        }}
        title={t('general.deleteTitle', names)}
        description={t('general.deleteDescription')}
      >
        <div className="grid gap-2">
          <Label htmlFor={`${id}-confirm`}>{t('general.deleteConfirm', names)}</Label>
          <Input
            id={`${id}-confirm`}
            autoComplete="off"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
        </div>
        <DialogActions>
          <Button variant="secondary" onClick={() => setDeleting(false)}>
            {shared('cancel')}
          </Button>
          <Button
            variant="danger"
            disabled={confirm !== organization.id}
            onClick={() => {
              setDeleting(false)
              soon('deleteOrganization')
            }}
          >
            {t('general.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

/** The settings of the organization chosen in the address. */
export function OrganizationPage({
  organization,
  tab,
  onTab,
  inviting,
  onInviting
}: {
  organization: Organization
  tab: OrganizationTab
  onTab: (tab: OrganizationTab) => void
  /** The invitation dialog, kept in the address so other screens can open it. */
  inviting?: boolean
  onInviting?: (open: boolean) => void
}) {
  const { t } = useTranslation('organizations')
  return (
    <Page
      title={
        <span className="flex items-center gap-3">
          <Avatar name={organization.name} className="size-12 rounded-control text-title" />
          {organization.name}
        </span>
      }
      subtitle={t('subtitle', { role: t(`role.${organization.role}`) })}
    >
      <Tabs value={tab} onValueChange={(value) => onTab(value as OrganizationTab)}>
        <div className="border-b-(length:--stroke) border-solid border-border pb-4">
          <TabsList aria-label={t('title')}>
            <TabsTrigger value="general">{t('tabs.general')}</TabsTrigger>
            <TabsTrigger value="members">{t('tabs.members')}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="general" className="mt-6">
          <General organization={organization} />
        </TabsContent>
        <TabsContent value="members" className="mt-6">
          <MembersTable organization={organization} inviting={inviting} onInviting={onInviting} />
        </TabsContent>
      </Tabs>
    </Page>
  )
}
