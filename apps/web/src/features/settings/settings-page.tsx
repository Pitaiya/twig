import { useAuth } from '@twig/feature-auth'
import { languages, useTranslation, type Language } from '@twig/i18n'
import {
  Alert,
  Avatar,
  Badge,
  BrandIcon,
  Button,
  Choice,
  ChoiceGroup,
  Dialog,
  DialogActions,
  Input,
  Label,
  Select,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@twig/ui'
import {
  CalendarClock,
  CalendarX,
  Download,
  Lock,
  LogOut,
  Mail,
  Monitor,
  Newspaper,
  Siren,
  Upload,
  Users,
  type LucideIcon
} from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { useNotify, useSoon } from '../../shared/notify'
import { Page, Row, Rows, Section } from '../../shared/page'
import { languageNames, nameOf } from '../../shared/person'
import {
  dateFormats,
  readDateFormat,
  writeDateFormat,
  type DateFormat
} from '../../shared/date-format'
import {
  describeBrowser,
  notificationKinds,
  readNotifications,
  writeNotifications,
  type NotificationKind
} from './model/preferences'
import { settingsTabs, type SettingsTab } from './model/search'

const icon = (Icon: LucideIcon) => <Icon aria-hidden strokeWidth={2.25} />

/** A square with an icon or a brand at the start of a row. */
function Tile({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-popover text-muted-foreground [&>svg]:size-4.5">
      {children}
    </span>
  )
}

function useEmail() {
  return useAuth().session?.user.email ?? ''
}

function Profile() {
  const { t } = useTranslation('settings')
  const shared = useTranslation('shared').t
  const soon = useSoon()
  const id = useId()
  const email = useEmail()
  const name = nameOf(email)
  return (
    <>
      <Section title={t('profile.photo')} description={t('profile.photoAbout')}>
        <div className="flex items-center gap-4">
          <Avatar name={name} className="size-16 text-title" />
          <Button variant="secondary" size="sm" onClick={() => soon('photo')}>
            {icon(Upload)}
            {t('profile.upload')}
          </Button>
        </div>
      </Section>
      <Section title={t('profile.data')} description={t('profile.dataAbout')}>
        <div className="grid max-w-120 gap-2">
          <Label htmlFor={`${id}-name`}>{t('profile.name')}</Label>
          <Input id={`${id}-name`} defaultValue={name} autoComplete="name" />
        </div>
        <div className="grid max-w-120 gap-2">
          <Label htmlFor={`${id}-email`}>{t('profile.email')}</Label>
          <Input id={`${id}-email`} value={email} readOnly />
          <span className="flex items-center gap-1.5 text-body-sm text-muted-foreground [&>svg]:size-4">
            {icon(Lock)}
            {t('profile.emailHint')}
          </span>
        </div>
        <div>
          <Button onClick={() => soon('name')}>{shared('save')}</Button>
        </div>
      </Section>
    </>
  )
}

function Preferences() {
  const { t, i18n } = useTranslation('settings')
  const shared = useTranslation('shared').t
  const notify = useNotify()
  const id = useId()
  const email = useEmail()
  const [format, setFormat] = useState<DateFormat>(() => readDateFormat(email))
  const example = new Date(new Date().getFullYear(), 10, 28)
  const samples: Record<DateFormat, string> = {
    short: new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' }).format(
      example
    ),
    numeric: new Intl.DateTimeFormat(i18n.language, { dateStyle: 'short' }).format(example)
  }
  return (
    <>
      <Section title={t('preferences.language')} description={t('preferences.languageAbout')}>
        <div className="grid max-w-80 gap-2">
          <Label htmlFor={`${id}-language`} className="sr-only">
            {t('preferences.language')}
          </Label>
          <Select
            id={`${id}-language`}
            value={i18n.language}
            onChange={(event) =>
              void i18n
                .changeLanguage(event.target.value as Language)
                .then(() => notify(t('preferences.languageSaved')))
            }
          >
            {languages.map((language) => (
              <option key={language} value={language} lang={language}>
                {languageNames[language]}
              </option>
            ))}
          </Select>
        </div>
      </Section>
      <Section title={t('preferences.theme')} description={t('preferences.themeAbout')}>
        <ChoiceGroup
          legend={t('preferences.theme')}
          columns={2}
          className="max-w-120 [&>legend]:sr-only"
        >
          <Choice
            name="theme"
            value="dark"
            defaultChecked
            title={t('preferences.dark')}
            preview={
              <span aria-hidden className="flex h-14 gap-1.5 rounded-sm bg-background p-2">
                <span className="flex-1 rounded-xs bg-card" />
                <span className="w-4 rounded-xs bg-primary" />
              </span>
            }
          />
          <Choice
            name="theme"
            value="light"
            soon={shared('comingSoon')}
            title={t('preferences.light')}
            preview={
              <span aria-hidden className="flex h-14 gap-1.5 rounded-sm bg-foreground p-2">
                <span className="flex-1 rounded-xs bg-muted-foreground" />
                <span className="w-4 rounded-xs bg-primary" />
              </span>
            }
          />
        </ChoiceGroup>
      </Section>
      <Section title={t('preferences.dates')} description={t('preferences.datesAbout')}>
        <ChoiceGroup
          legend={t('preferences.dates')}
          columns={2}
          className="max-w-120 [&>legend]:sr-only"
        >
          {dateFormats.map((option) => (
            <Choice
              key={option}
              name="date-format"
              value={option}
              checked={format === option}
              onChange={() => {
                setFormat(option)
                writeDateFormat(email, option)
                notify(t('preferences.saved'))
              }}
              title={samples[option]}
              description={t(`preferences.${option}`)}
            />
          ))}
        </ChoiceGroup>
      </Section>
    </>
  )
}

const notificationIcons: Record<NotificationKind, LucideIcon> = {
  critical: Siren,
  dueSoon: CalendarClock,
  overdue: CalendarX,
  weekly: Newspaper,
  organization: Users
}

function Notifications() {
  const { t } = useTranslation('settings')
  const notify = useNotify()
  const id = useId()
  const email = useEmail()
  const [chosen, setChosen] = useState(() => readNotifications(email))
  return (
    <>
      <Alert>{t('notifications.notYet')}</Alert>
      <div className="pt-6">
        <Section
          title={t('notifications.email')}
          description={t('notifications.emailAbout', { email })}
        >
          <Rows>
            {notificationKinds.map((kind) => (
              <Row
                key={kind}
                as="label"
                htmlFor={`${id}-${kind}`}
                icon={icon(notificationIcons[kind])}
                title={t(`notifications.kinds.${kind}.title`)}
                description={t(`notifications.kinds.${kind}.about`)}
              >
                <Switch
                  id={`${id}-${kind}`}
                  checked={chosen[kind]}
                  onCheckedChange={(checked) => {
                    const next = { ...chosen, [kind]: checked }
                    setChosen(next)
                    writeNotifications(email, next)
                    notify(t('notifications.saved'))
                  }}
                />
              </Row>
            ))}
          </Rows>
        </Section>
      </div>
    </>
  )
}

function Privacy() {
  const { t } = useTranslation('settings')
  const shared = useTranslation('shared').t
  const soon = useSoon()
  const id = useId()
  const email = useEmail()
  const [deleting, setDeleting] = useState(false)
  const [confirm, setConfirm] = useState('')
  const { browser, system } = describeBrowser(navigator.userAgent)
  const where = browser && system ? t('privacy.browserOn', { browser, system }) : t('privacy.now')

  return (
    <>
      <Section title={t('privacy.methods')} description={t('privacy.methodsAbout')}>
        <Rows>
          <Row icon={<Tile>{icon(Mail)}</Tile>} title={t('privacy.password')} description={email}>
            <Button variant="secondary" size="sm" onClick={() => soon('password')}>
              {t('privacy.changePassword')}
            </Button>
          </Row>
          <Row
            icon={
              <Tile>
                <BrandIcon brand="google" className="size-4.5" />
              </Tile>
            }
            title={t('privacy.google')}
            description={t('privacy.googleAbout')}
          />
          <Row
            icon={
              <Tile>
                <BrandIcon brand="github" className="size-4.5" />
              </Tile>
            }
            title={t('privacy.github')}
            description={t('privacy.githubAbout')}
          >
            <Badge>{shared('comingSoon')}</Badge>
          </Row>
        </Rows>
      </Section>
      <Section title={t('privacy.sessions')} description={t('privacy.sessionsAbout')}>
        <Rows>
          <Row
            icon={<Tile>{icon(Monitor)}</Tile>}
            title={t('privacy.thisBrowser')}
            description={where}
          >
            <Badge tone="success">{t('privacy.thisSession')}</Badge>
          </Row>
        </Rows>
        <div>
          <Button variant="secondary" size="sm" onClick={() => soon('sessions')}>
            {icon(LogOut)}
            {t('privacy.signOutOthers')}
          </Button>
        </div>
      </Section>
      <Section title={t('privacy.data')} description={t('privacy.dataAbout')}>
        <Rows>
          <Row
            icon={<Tile>{icon(Download)}</Tile>}
            title={t('privacy.export')}
            description={t('privacy.exportAbout')}
          >
            <Button variant="secondary" size="sm" onClick={() => soon('export')}>
              {t('privacy.exportAction')}
            </Button>
          </Row>
        </Rows>
        <div className="flex flex-wrap gap-4 text-body-sm">
          <button
            type="button"
            className="cursor-pointer text-primary-text underline"
            onClick={() => soon('terms')}
          >
            {t('privacy.terms')}
          </button>
          <button
            type="button"
            className="cursor-pointer text-primary-text underline"
            onClick={() => soon('privacy')}
          >
            {t('privacy.policy')}
          </button>
        </div>
      </Section>
      <Section title={t('privacy.danger')} description={t('privacy.dangerAbout')}>
        <Rows danger>
          <Row title={t('privacy.delete')} description={t('privacy.deleteAbout')}>
            <Button
              variant="secondary"
              size="sm"
              className="text-destructive"
              onClick={() => setDeleting(true)}
            >
              {t('privacy.deleteAction')}
            </Button>
          </Row>
        </Rows>
      </Section>
      <Dialog
        open={deleting}
        onOpenChange={(open) => {
          setDeleting(open)
          setConfirm('')
        }}
        title={t('privacy.deleteTitle')}
        description={t('privacy.deleteDescription')}
        closeLabel={shared('close')}
      >
        <form
          className="grid gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setDeleting(false)
            setConfirm('')
            soon('deleteAccount')
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor={`${id}-confirm`}>{t('privacy.deleteConfirm')}</Label>
            <Input
              id={`${id}-confirm`}
              autoComplete="off"
              placeholder={email}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </div>
          <DialogActions>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              {shared('cancel')}
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={confirm.trim().toLowerCase() !== email.toLowerCase()}
            >
              {t('privacy.delete')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

const panels: Record<SettingsTab, () => ReactNode> = {
  profile: Profile,
  preferences: Preferences,
  notifications: Notifications,
  privacy: Privacy
}

/** The settings of the person signed in, in four tabs. */
export function SettingsPage({
  tab,
  onTab
}: {
  tab: SettingsTab
  onTab: (tab: SettingsTab) => void
}) {
  const { t } = useTranslation('settings')
  return (
    <Page title={t('title')} subtitle={t('subtitle')}>
      <Tabs value={tab} onValueChange={(value) => onTab(value as SettingsTab)}>
        <TabsList aria-label={t('tabs.label')}>
          {settingsTabs.map((name) => (
            <TabsTrigger key={name} value={name}>
              {t(`tabs.${name}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        {settingsTabs.map((name) => {
          const Panel = panels[name]
          return (
            <TabsContent key={name} value={name} className="mt-6">
              <Panel />
            </TabsContent>
          )
        })}
      </Tabs>
    </Page>
  )
}
