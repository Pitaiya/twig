import { zodResolver } from '@hookform/resolvers/zod'
import { ApiError, type InvitationPreview, type Role } from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import { Avatar, Button, Choice, ChoiceGroup, cn, Dialog, DialogActions, Label } from '@twig/ui'
import { CircleCheck, Copy, Crown, UserRound, X } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Failure } from '../../shared/failure'
import { Field } from '../../shared/field'
import { useNotify } from '../../shared/notify'
import {
  useAcceptInvitation,
  useCreateOrganization,
  useInviteMany,
  useMembers,
  usePreviewInvitation,
  useRefreshOrganizations,
  type Invited
} from './api'
import { organizationIdPattern, suggestIdentifier } from './model/identifier'
import { addEmails, emailProblem, invitationToken } from './model/invite'

interface DialogState {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const isConflict = (error: Error | null) => error instanceof ApiError && error.status === 409

const createForm = z.object({
  name: z.string().trim().min(1),
  id: z.string().regex(organizationIdPattern)
})
type CreateForm = z.infer<typeof createForm>

/** The end of a creation: what happened and the next step. */
function Done({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="grid flex-1 content-start gap-4">
      <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">
        <CircleCheck className="size-7" aria-hidden strokeWidth={2.25} />
      </span>
      <p className="text-heading font-extrabold">{title}</p>
      <p className="text-body text-muted-foreground">{text}</p>
      <DialogActions>{children}</DialogActions>
    </div>
  )
}

/**
 * Creates an organization (DESIGN.md › Criar organização): the address follows
 * the name until the person edits it, and a taken one says so on the field.
 */
export function CreateOrganizationDialog({
  open,
  onOpenChange,
  onCreated,
  onInvite
}: DialogState & {
  onCreated: (organization: string) => void
  /** Shown after creating, to call the team; without it, only "not now". */
  onInvite?: (organization: string) => void
}) {
  const { t } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const create = useCreateOrganization()
  const refresh = useRefreshOrganizations()
  const [created, setCreated] = useState<CreateForm | null>(null)
  const [taken, setTaken] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    getFieldState,
    formState: { errors }
  } = useForm<CreateForm>({
    resolver: zodResolver(createForm),
    defaultValues: { name: '', id: '' },
    mode: 'onTouched'
  })
  // The address follows the name until the person types one.
  const name = register('name', {
    onChange: (event: { target: { value: string } }) => {
      if (!getFieldState('id').isDirty) setValue('id', suggestIdentifier(event.target.value))
    }
  })

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      reset()
      create.reset()
      setCreated(null)
      if (created) {
        void refresh()
        onCreated(created.id)
      }
    }
  }
  const submit = handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => setCreated(values),
      onError: (error) => {
        if (!isConflict(error)) return
        setTaken(values.id)
        setError('id', { type: 'taken' }, { shouldFocus: true })
      }
    })
  )

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      size="form"
      title={t('create.title')}
      description={t('create.description')}
      closeLabel={shared('close')}
    >
      {created ? (
        <Done title={t('create.doneTitle', { name: created.name })} text={t('create.doneText')}>
          <Button variant="secondary" onClick={() => close(false)}>
            {t('create.later')}
          </Button>
          {onInvite && (
            <Button
              onClick={() => {
                onOpenChange(false)
                reset()
                create.reset()
                setCreated(null)
                void refresh()
                onInvite(created.id)
              }}
            >
              {t('create.invite')}
            </Button>
          )}
        </Done>
      ) : (
        <form
          className="grid flex-1 content-start gap-5"
          noValidate
          onSubmit={(event) => void submit(event)}
        >
          <Field
            label={t('create.name')}
            placeholder={t('create.namePlaceholder')}
            autoComplete="organization"
            hint={t('create.nameHint')}
            invalid={errors.name && t('create.nameInvalid')}
            {...name}
          />
          <Field
            label={t('create.id')}
            prefix="twig.app/"
            placeholder="minha-empresa"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            className="font-mono text-body-sm"
            hint={t('create.idHint')}
            invalid={
              errors.id &&
              (errors.id.type === 'taken'
                ? t('create.taken', { id: taken })
                : t('create.idInvalid'))
            }
            {...register('id')}
          />
          <Failure error={isConflict(create.error) ? null : create.error} />
          <DialogActions>
            <Button type="button" variant="secondary" onClick={() => close(false)}>
              {shared('cancel')}
            </Button>
            <Button type="submit" loading={create.isPending}>
              {t('create.submit')}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  )
}

const acceptForm = z.object({ code: z.string().refine((text) => invitationToken(text) !== '') })
type AcceptForm = z.infer<typeof acceptForm>

/** The organization of an invitation, for the person to confirm. */
function InvitationCard({ preview }: { preview: InvitationPreview }) {
  const { t } = useTranslation('organizations')
  return (
    <div className="grid gap-3">
      <span className="text-caption font-bold tracking-wide text-muted-foreground uppercase">
        {t('accept.valid')}
      </span>
      <div className="frame flex items-center gap-3 rounded-box border-border bg-card p-4">
        <Avatar name={preview.organization.name} />
        <div className="grid min-w-0">
          <strong className="truncate text-title font-extrabold">
            {preview.organization.name}
          </strong>
          <span className="truncate text-body-sm text-muted-foreground">
            {t('accept.people', { count: preview.members })} ·{' '}
            {t('accept.invitedBy', { email: preview.invited_by })}
          </span>
        </div>
      </div>
      <p className="text-body">
        {t('accept.roleLine', { role: t(`role.${preview.role}`) })}{' '}
        <span className="text-muted-foreground">{t(`role.${preview.role}About`)}.</span>
      </p>
    </div>
  )
}

/**
 * Joins an organization with an invitation (DESIGN.md › Entrar com convite):
 * the code or the link first, then the organization to confirm.
 */
export function AcceptInvitationDialog({
  open,
  onOpenChange,
  onJoined
}: DialogState & { onJoined: (organization: string) => void }) {
  const { t } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const email = useAuth().session?.user.email ?? ''
  const preview = usePreviewInvitation()
  const accept = useAcceptInvitation()
  const [token, setToken] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<AcceptForm>({
    resolver: zodResolver(acceptForm),
    defaultValues: { code: '' },
    mode: 'onTouched'
  })

  const startOver = () => {
    reset()
    preview.reset()
    accept.reset()
    setToken('')
  }
  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) startOver()
  }
  const submit = handleSubmit(({ code }) => {
    const found = invitationToken(code)
    setToken(found)
    preview.mutate(found)
  })
  const join = () =>
    accept.mutate(token, {
      onSuccess: ({ organization_id }) => {
        notify(t('accept.joined'))
        close(false)
        onJoined(organization_id)
      }
    })

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      size="form"
      title={t('accept.title')}
      description={t('accept.description', { email })}
      closeLabel={shared('close')}
    >
      {preview.data ? (
        <div className="grid flex-1 content-start gap-4">
          <InvitationCard preview={preview.data} />
          <Failure
            error={accept.error}
            known={{ 403: t('accept.refused'), 409: t('accept.already') }}
          />
          <DialogActions>
            <Button variant="secondary" onClick={startOver}>
              {t('accept.other')}
            </Button>
            <Button loading={accept.isPending} onClick={join}>
              {t('accept.join', { name: preview.data.organization.name })}
            </Button>
          </DialogActions>
        </div>
      ) : (
        <form
          className="grid flex-1 content-start gap-5"
          noValidate
          onSubmit={(event) => void submit(event)}
        >
          <Field
            label={t('accept.code')}
            placeholder={t('accept.codePlaceholder')}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="font-mono text-body-sm"
            hint={t('accept.codeHint')}
            invalid={errors.code && t('accept.codeInvalid')}
            {...register('code')}
          />
          <Failure
            error={preview.error}
            known={{ 404: t('accept.notFound'), 409: t('accept.expired') }}
          />
          <DialogActions>
            <Button type="button" variant="secondary" onClick={() => close(false)}>
              {shared('cancel')}
            </Button>
            <Button type="submit" loading={preview.isPending}>
              {t('accept.next')}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  )
}

/** The e-mails typed so far, as chips; a wrong one is marked and says why. */
function EmailChips({
  emails,
  members,
  draft,
  onDraft,
  onAdd,
  onRemove,
  empty
}: {
  emails: string[]
  members: string[]
  draft: string
  onDraft: (text: string) => void
  onAdd: (text: string) => void
  onRemove: (email: string) => void
  empty: boolean
}) {
  const { t } = useTranslation('organizations')
  const id = useId()
  const problems = emails.map((email) => emailProblem(email, members))
  const invalid = problems.filter((p) => p === 'invalid').length
  const member = problems.filter((p) => p === 'member').length
  const wrong = invalid > 0 || member > 0 || empty
  let note = t('invite.emailsHint')
  if (empty) note = t('invite.emailsEmpty')
  else if (wrong) {
    const counts = [
      invalid > 0 && t('invite.invalidCount', { count: invalid }),
      member > 0 && t('invite.memberCount', { count: member })
    ].filter(Boolean)
    note = `${counts.join(' · ')}. ${t('invite.removeHint')}`
  }
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{t('invite.emails')}</Label>
      <div
        className={cn(
          'frame flex min-h-12 flex-wrap items-center gap-1.5 rounded-control bg-background p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
          wrong ? 'border-destructive' : 'border-input'
        )}
      >
        {emails.map((email, index) => (
          <span
            key={email}
            className={cn(
              'frame inline-flex h-8 items-center gap-1 rounded-full pr-1 pl-3 text-body-sm font-semibold',
              problems[index]
                ? 'border-destructive bg-destructive/10 text-destructive'
                : 'border-border bg-card'
            )}
          >
            {email}
            <button
              type="button"
              className="grid size-6 cursor-pointer place-items-center rounded-full hover:bg-border focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={t('invite.remove', { email })}
              onClick={() => onRemove(email)}
            >
              <X className="size-3.5" aria-hidden strokeWidth={2.5} />
            </button>
          </span>
        ))}
        <input
          id={id}
          // text, not email: an email input trims the space that closes a chip
          type="text"
          inputMode="email"
          autoCapitalize="none"
          autoComplete="off"
          aria-invalid={wrong || undefined}
          aria-describedby={`${id}-note`}
          placeholder={emails.length > 0 ? t('invite.more') : t('invite.emailsPlaceholder')}
          className="h-9 min-w-40 flex-1 bg-transparent px-2 text-body outline-none placeholder:text-muted-foreground"
          value={draft}
          onChange={(event) => {
            // Every e-mail closed by a separator becomes a chip; the rest stays typed.
            const parts = event.target.value.split(/[\s,;]+/)
            const rest = parts.pop() ?? ''
            if (parts.some(Boolean)) onAdd(parts.join(' '))
            onDraft(rest)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && draft.trim()) {
              event.preventDefault()
              onAdd(draft)
            }
            if (event.key === 'Backspace' && !draft && emails.length > 0) {
              onRemove(emails[emails.length - 1]!)
            }
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData('text')
            if (/[\s,;]/.test(text.trim())) {
              event.preventDefault()
              onAdd(`${draft} ${text}`)
            }
          }}
          onBlur={() => {
            if (draft.trim()) onAdd(draft)
          }}
        />
      </div>
      <p
        id={`${id}-note`}
        aria-live="polite"
        className={cn(
          'text-body-sm',
          wrong ? 'font-semibold text-destructive' : 'text-muted-foreground'
        )}
      >
        {note}
      </p>
    </div>
  )
}

/** The codes just created, one per e-mail, shown only now. */
function InvitedList({ invited }: { invited: Invited[] }) {
  const { t } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  return (
    <ul className="grid gap-2">
      {invited.map(({ email, token }) => (
        <li
          key={email}
          className="frame grid gap-2 rounded-control border-dashed border-input px-3.5 py-3"
        >
          <span className="text-body-sm font-semibold">{email}</span>
          <div className="flex items-center gap-2">
            <code
              className="min-w-0 flex-1 font-mono text-body-sm break-all"
              aria-label={t('invite.codeOf', { email })}
            >
              {token}
            </code>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(token)
                notify(t('invite.copied'))
              }}
            >
              <Copy aria-hidden strokeWidth={2.25} />
              {shared('copy')}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

type InviteFailure = Error & { invited?: Invited[]; email?: string }

/**
 * Invites people (DESIGN.md › Convidar pessoas): e-mails as chips, a role in
 * cards, then one code per e-mail to send.
 */
export function InviteDialog({
  organization,
  open,
  onOpenChange
}: DialogState & { organization: string }) {
  const { t, i18n } = useTranslation('organizations')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const invite = useInviteMany(organization)
  const members = (useMembers(organization).data ?? []).map((member) => member.email)
  const [emails, setEmails] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [role, setRole] = useState<Role>('member')
  const [tried, setTried] = useState(false)

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setEmails([])
      setDraft('')
      setRole('member')
      setTried(false)
      invite.reset()
    }
  }
  const all = draft.trim() ? addEmails(emails, draft) : emails
  const valid = all.filter((email) => !emailProblem(email, members))
  const invited = invite.data
  const failed = invite.error as InviteFailure | null
  const submit = () => {
    setEmails(all)
    setDraft('')
    setTried(true)
    if (all.length === 0 || valid.length !== all.length) return
    invite.mutate({ emails: all, role })
  }

  if (invited) {
    const date = new Date(invited[0]?.expiresAt ?? '').toLocaleDateString(i18n.language, {
      day: 'numeric',
      month: 'short'
    })
    return (
      <Dialog
        open={open}
        onOpenChange={close}
        size="form"
        title={t('invite.sentTitle', { count: invited.length })}
        description={t('invite.sentHint', { date })}
        closeLabel={shared('close')}
      >
        <InvitedList invited={invited} />
        <DialogActions>
          {invited.length > 1 && (
            <Button
              variant="secondary"
              onClick={() => {
                void navigator.clipboard?.writeText(
                  invited.map(({ email, token }) => `${email}: ${token}`).join('\n')
                )
                notify(t('invite.copiedAll'))
              }}
            >
              <Copy aria-hidden strokeWidth={2.25} />
              {t('invite.copyAll')}
            </Button>
          )}
          <Button onClick={() => close(false)}>{t('invite.done')}</Button>
        </DialogActions>
      </Dialog>
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      size="form"
      title={t('invite.title')}
      description={t('invite.description')}
      closeLabel={shared('close')}
    >
      <form
        className="grid flex-1 content-start gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <EmailChips
          emails={emails}
          members={members}
          draft={draft}
          onDraft={setDraft}
          onAdd={(text) => {
            setEmails((current) => addEmails(current, text))
            setDraft('')
          }}
          onRemove={(email) => setEmails(emails.filter((e) => e !== email))}
          empty={tried && all.length === 0}
        />
        <ChoiceGroup legend={t('role.label')} columns={2}>
          <Choice
            name="role"
            value="member"
            icon={UserRound}
            title={t('role.member')}
            description={t('role.memberAbout')}
            checked={role === 'member'}
            onChange={() => setRole('member')}
          />
          <Choice
            name="role"
            value="owner"
            icon={Crown}
            title={t('role.owner')}
            description={t('role.ownerAbout')}
            checked={role === 'owner'}
            onChange={() => setRole('owner')}
          />
        </ChoiceGroup>
        {failed?.email && (
          <p role="alert" className="text-body-sm font-semibold text-destructive">
            {t('invite.failed', { email: failed.email })}
          </p>
        )}
        {failed?.invited && failed.invited.length > 0 && <InvitedList invited={failed.invited} />}
        <DialogActions>
          <Button type="button" variant="secondary" onClick={() => close(false)}>
            {shared('cancel')}
          </Button>
          <Button type="submit" loading={invite.isPending}>
            {t('invite.submit', { count: Math.max(valid.length, 1) })}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
