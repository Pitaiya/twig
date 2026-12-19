import { Link } from '@tanstack/react-router'
import { useAuth } from '@twig/feature-auth'
import { languages, useTranslation } from '@twig/i18n'
import {
  Avatar,
  Badge,
  Button,
  cn,
  Dialog,
  DialogActions,
  hiddenInRail,
  Label,
  Logo,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  sidebarButton,
  Textarea
} from '@twig/ui'
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronsUpDown,
  Languages,
  LifeBuoy,
  LogOut,
  Plus,
  Settings,
  Ticket
} from 'lucide-react'
import { useId, useState } from 'react'

import { AcceptInvitationDialog, CreateOrganizationDialog } from '../features/organizations'
import { useSoon } from '../shared/notify'
import { languageNames, nameOf } from '../shared/person'
import {
  useCurrentOrganization,
  useHasProvider,
  useInvitePeople,
  useSelectOrganization
} from './current-organization'

const menuLabel = 'px-3 pt-2 pb-1 text-caption font-semibold text-muted-foreground'
const chevron = cn('ml-auto size-4 shrink-0 text-muted-foreground', hiddenInRail)

/** The organization switcher at the top of the sidebar. */
export function OrganizationSwitcher() {
  const hasProvider = useHasProvider()
  if (!hasProvider) return <Logo name="Twig" />
  return <Switcher />
}

function Switcher() {
  const { t } = useTranslation('organizations')
  const { list, current } = useCurrentOrganization()
  const select = useSelectOrganization()
  const invitePeople = useInvitePeople()
  const [dialog, setDialog] = useState<'create' | 'accept' | null>(null)
  const name = current?.name ?? 'Twig'

  return (
    <>
      <Menu>
        <MenuTrigger asChild>
          <button type="button" className={sidebarButton}>
            <Avatar name={name} className="rounded-sm" />
            <span className={cn('min-w-0 flex-1', hiddenInRail)}>
              <span className="block truncate text-label font-extrabold">{name}</span>
              <span
                className={cn(
                  'block truncate text-caption font-semibold',
                  current && !current.active ? 'text-criticality-medium' : 'text-muted-foreground'
                )}
              >
                {current && !current.active ? t('waiting') : t('switcher.subtitle')}
              </span>
            </span>
            <ChevronsUpDown aria-hidden strokeWidth={2.25} className={chevron} />
          </button>
        </MenuTrigger>
        <MenuContent className="w-70" aria-label={t('switcher.label')}>
          {list && list.length > 0 && (
            <>
              <div className={menuLabel}>{t('switcher.yours')}</div>
              {list.map((organization) => (
                <MenuItem key={organization.id} onSelect={() => select(organization.id)}>
                  <span className="min-w-0 flex-1 truncate">{organization.name}</span>
                  {!organization.active && (
                    <Badge tone="medium" outlined>
                      {t('switcher.pending')}
                    </Badge>
                  )}
                  {organization.id === current?.id && (
                    <Check aria-hidden strokeWidth={2.25} className="text-primary-text" />
                  )}
                </MenuItem>
              ))}
              <MenuSeparator />
            </>
          )}
          <MenuItem onSelect={() => setDialog('create')}>
            <Plus aria-hidden strokeWidth={2.25} />
            {t('create.open')}
          </MenuItem>
          <MenuItem onSelect={() => setDialog('accept')}>
            <Ticket aria-hidden strokeWidth={2.25} />
            {t('accept.open')}
          </MenuItem>
        </MenuContent>
      </Menu>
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

/** The person at the bottom of the sidebar: settings, help, language and sign out. */
export function PersonMenu() {
  const { t, i18n } = useTranslation(['app', 'auth', 'i18n'])
  const { session, signOut } = useAuth()
  const [help, setHelp] = useState(false)
  const email = session?.user.email ?? ''
  const name = nameOf(email)

  return (
    <>
      <Menu>
        <MenuTrigger asChild>
          <button type="button" className={sidebarButton}>
            <Avatar name={name} />
            <span className={cn('min-w-0 flex-1', hiddenInRail)}>
              <span className="block truncate text-label font-extrabold">{name}</span>
              <span className="block truncate text-caption font-semibold text-muted-foreground">
                {email}
              </span>
            </span>
            <ChevronsUpDown aria-hidden strokeWidth={2.25} className={chevron} />
          </button>
        </MenuTrigger>
        <MenuContent side="top" className="w-70" aria-label={t('app:person.label')}>
          <MenuItem asChild>
            <Link to="/settings" search={{ tab: 'profile' }}>
              <Settings aria-hidden strokeWidth={2.25} />
              {t('app:person.settings')}
            </Link>
          </MenuItem>
          <MenuItem onSelect={() => setHelp(true)}>
            <LifeBuoy aria-hidden strokeWidth={2.25} />
            {t('app:person.help')}
          </MenuItem>
          <MenuSeparator />
          <div className={menuLabel}>{t('i18n:language')}</div>
          {languages.map((language) => (
            <MenuItem
              key={language}
              lang={language}
              onSelect={() => void i18n.changeLanguage(language)}
            >
              <Languages aria-hidden strokeWidth={2.25} />
              <span className="flex-1">{languageNames[language]}</span>
              {i18n.language === language && (
                <Check aria-hidden strokeWidth={2.25} className="text-primary-text" />
              )}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem onSelect={() => void signOut()}>
            <LogOut aria-hidden strokeWidth={2.25} />
            {t('auth:signOut')}
          </MenuItem>
        </MenuContent>
      </Menu>
      <HelpDialog open={help} onOpenChange={setHelp} />
    </>
  )
}

/** Help and feedback, from the menu of the person. */
function HelpDialog({
  open,
  onOpenChange
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('app')
  const shared = useTranslation('shared').t
  const soon = useSoon()
  const id = useId()
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('help.title')}
      description={t('help.description')}
      closeLabel={shared('close')}
    >
      <button
        type="button"
        onClick={() => soon('docs')}
        className="frame flex cursor-pointer items-center gap-3 rounded-control border-border bg-card px-3.5 py-3 text-left transition-colors hover:border-input"
      >
        <BookOpen aria-hidden strokeWidth={2.25} className="size-5 text-muted-foreground" />
        <span className="flex min-w-0 flex-1 flex-col">
          <strong className="text-label font-bold">{t('help.docs')}</strong>
          <span className="text-body-sm text-muted-foreground">{t('help.docsAbout')}</span>
        </span>
        <ArrowUpRight aria-hidden strokeWidth={2.25} className="size-5 text-muted-foreground" />
      </button>
      <div className="grid gap-2">
        <Label htmlFor={id}>{t('help.feedback')}</Label>
        <Textarea id={id} placeholder={t('help.feedbackPlaceholder')} />
      </div>
      <DialogActions>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          {shared('cancel')}
        </Button>
        <Button
          onClick={() => {
            onOpenChange(false)
            soon('feedback')
          }}
        >
          {t('help.send')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
