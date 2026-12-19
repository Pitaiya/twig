import type { Member, Organization } from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogActions,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Skeleton
} from '@twig/ui'
import { Crown, Ellipsis, Lock, UserMinus, UserPlus } from 'lucide-react'
import { useState } from 'react'

import { Failure, LoadError } from '../../shared/failure'
import { useNotify } from '../../shared/notify'
import { useMembers, useRemoveMember } from './api'
import { InviteDialog } from './dialogs'

const cell = 'px-4 py-3 text-left align-middle'
const head = 'h-11 px-4 text-left text-label-sm font-bold whitespace-nowrap text-muted-foreground'

export function MembersTable({
  organization,
  inviting: held,
  onInviting
}: {
  organization: Organization
  /** When given, the invitation dialog follows it instead of its own state. */
  inviting?: boolean
  onInviting?: (open: boolean) => void
}) {
  const { t, i18n } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const email = useAuth().session?.user.email.toLowerCase()
  const members = useMembers(organization.id)
  const remove = useRemoveMember(organization.id)
  const [own, setOwn] = useState(false)
  const inviting = held ?? own
  const setInviting = onInviting ?? setOwn
  const [leaving, setLeaving] = useState<Member>()
  const isOwner = organization.role === 'owner'
  const isSelf = (member: Member) => member.email.toLowerCase() === email
  const action = leaving && isSelf(leaving) ? 'leave' : 'remove'
  const names = { email: leaving?.email, organization: organization.name }
  const list = members.data

  if (members.isError) {
    return <LoadError error={members.error} what="members" onRetry={() => void members.refetch()} />
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body text-muted-foreground">
          {list ? t('members.count', { count: list.length }) : shared('loading')}
        </p>
        {isOwner ? (
          <Button onClick={() => setInviting(true)}>
            <UserPlus aria-hidden strokeWidth={2.25} />
            {t('invite.open')}
          </Button>
        ) : (
          <p className="flex items-center gap-2 text-body-sm font-semibold text-muted-foreground">
            <Lock aria-hidden strokeWidth={2.25} className="size-4" />
            {t('members.ownersOnly')}
          </p>
        )}
      </div>
      <Failure error={remove.error} known={{ 409: t('members.lastOwner') }} />
      <div className="frame overflow-hidden rounded-box border-border bg-card">
        <table
          className="w-full border-collapse text-body max-sm:block"
          aria-label={t('tabs.members')}
        >
          <thead className="bg-background max-sm:hidden">
            <tr className="border-b-(length:--stroke) border-solid border-border">
              <th className={head}>{t('members.person')}</th>
              <th className={`${head} w-36`}>{t('role.label')}</th>
              <th className={`${head} w-36`}>{t('members.joined')}</th>
              <th className={`${head} w-16`}>
                <span className="sr-only">{t('members.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody className="max-sm:block [&>tr+tr]:border-t-(length:--stroke) [&>tr+tr]:border-solid [&>tr+tr]:border-border">
            {members.isPending &&
              [0, 1, 2].map((row) => (
                <tr key={row} aria-hidden>
                  <td className={cell} colSpan={4}>
                    <Skeleton className="h-8 w-64 animate-pulse" />
                  </td>
                </tr>
              ))}
            {list?.map((member) => (
              <tr
                key={member.uid}
                className="transition-colors hover:bg-popover max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-2 max-sm:py-3.5 max-sm:pr-2 max-sm:pl-4"
              >
                <td className={`${cell} max-sm:p-0`}>
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={member.email} />
                    <span className="min-w-0">
                      <strong className="block font-bold break-all">
                        {member.email}{' '}
                        {isSelf(member) && (
                          <span className="font-medium text-muted-foreground">
                            {t('members.you')}
                          </span>
                        )}
                      </strong>
                    </span>
                  </span>
                </td>
                <td className={`${cell} max-sm:col-span-2 max-sm:row-start-2 max-sm:p-0`}>
                  <Badge>
                    {member.role === 'owner' && (
                      <Crown aria-hidden strokeWidth={2.25} className="size-3.5" />
                    )}
                    {t(`role.${member.role}`)}
                  </Badge>
                </td>
                <td className={`${cell} whitespace-nowrap text-muted-foreground max-sm:hidden`}>
                  {new Date(member.joined_at).toLocaleDateString(i18n.language, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </td>
                <td
                  className={`${cell} text-right max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0`}
                >
                  {(isOwner || isSelf(member)) && (
                    <Menu>
                      <MenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t('members.actionsFor', { email: member.email })}
                        >
                          <Ellipsis aria-hidden strokeWidth={2.25} />
                        </Button>
                      </MenuTrigger>
                      <MenuContent align="end">
                        <MenuItem
                          className="text-destructive"
                          onSelect={() => {
                            remove.reset()
                            setLeaving(member)
                          }}
                        >
                          <UserMinus aria-hidden strokeWidth={2.25} />
                          {isSelf(member) ? t('general.leave') : t('members.remove')}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isOwner && (
        <InviteDialog organization={organization.id} open={inviting} onOpenChange={setInviting} />
      )}
      <Dialog
        open={leaving !== undefined}
        onOpenChange={(open) => !open && setLeaving(undefined)}
        title={t(`members.${action}Title`, names)}
        description={t(`members.${action}Description`, names)}
      >
        <DialogActions>
          <Button variant="secondary" onClick={() => setLeaving(undefined)}>
            {shared('cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (leaving) {
                const done =
                  action === 'leave' ? t('members.left', names) : t('members.removed', names)
                remove.mutate(leaving, { onSuccess: () => notify(done) })
              }
              setLeaving(undefined)
            }}
          >
            {action === 'leave' ? t('general.leaveAction') : t('members.remove')}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
