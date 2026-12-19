import { expect, test, type Page } from '@playwright/test'
import { createFakeIdentity, serveFakeIdentity } from '@twig/feature-auth/testing'

import { createFakeApis, type FakeApis } from '@twig/api-client/testing'

const account = { email: 'teste@twig.test', password: 'dev-only-value' }

/** Whose ID token of the fake identity this is, as the real API reads it. */
function subjectOf(token: string): string | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  const { sub } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub: string }
  return sub.replace(/^uid-/, '')
}

let errors: string[]
let apis: FakeApis
test.beforeEach(async ({ page }) => {
  await serveFakeIdentity(page, createFakeIdentity([account]))
  apis = createFakeApis(subjectOf)
  await apis.serve(page)
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

const heading = (page: Page, name: string) => page.getByRole('heading', { name })

async function signIn(page: Page) {
  await page.getByLabel('E-mail').fill(account.email)
  await page.getByLabel('Senha').fill(account.password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}

test('keeps a page behind the login and opens it afterwards', async ({ page }) => {
  await page.goto('/integrations')
  await expect(page.getByRole('navigation')).toBeHidden()
  // The build under test logs in with Firebase, not with the development fake.
  await expect(page.getByText(/Login de desenvolvimento/)).toBeHidden()
  await signIn(page)
  await expect(heading(page, 'Integrações')).toBeVisible()
})

/** Opens the menu of the person, in the sidebar. */
const personMenu = (page: Page) =>
  page.getByRole('button', { name: new RegExp(account.email.replace('.', '\\.')) }).click()

test('remembers the session, moves between pages and signs out', async ({ page }) => {
  await page.goto('/')
  await signIn(page)
  await expect(heading(page, 'Débitos técnicos')).toBeVisible()

  await page.reload()
  await page.getByRole('link', { name: 'Integrações' }).click()
  await expect(page).toHaveURL(/\/integrations$/)

  await personMenu(page)
  await page.getByRole('menuitem', { name: 'Sair' }).click()
  await expect(page.getByLabel('Senha')).toBeVisible()
})

test('speaks the language chosen', async ({ page }) => {
  await page.goto('/')
  await signIn(page)
  await personMenu(page)
  await page.getByRole('menuitem', { name: 'English' }).click()
  await page.reload()
  await expect(heading(page, 'Technical debts')).toBeVisible()
})

/** Creates Acme from the organization page, with the token of who signed in. */
async function createAcme(page: Page) {
  await page.goto('/organization')
  await signIn(page)
  await page.getByRole('button', { name: 'Criar organização' }).click()
  const form = page.getByRole('dialog', { name: 'Criar organização' })
  await form.getByLabel('Nome').fill('Acme')
  await form.getByLabel('Endereço').fill('acme')
  await form.getByRole('button', { name: 'Criar organização' }).click()
  await expect(form.getByText('Acme está criada')).toBeVisible()
  await form.getByRole('button', { name: 'Agora não' }).click()
}

test('creates an organization with the token of who signed in', async ({ page }) => {
  await createAcme(page)
  await expect(page.getByText(account.email).first()).toBeVisible()
  expect(apis.provider.roleOf(account.email, 'acme')).toBe('owner')
})

test('records an intentional debt and accepts one found by the scan', async ({ page }) => {
  await createAcme(page)
  apis.debts.addScanned('acme', { id: 's1', title: 'TODO de 2024', severity: 'high' })
  await page.getByRole('link', { name: 'Débitos técnicos' }).click()
  const scanned = page.getByRole('button', { name: 'TODO de 2024', exact: true })
  await expect(scanned.first()).toBeVisible()

  await page.getByRole('button', { name: /Novo débito/ }).click()
  const form = page.getByRole('dialog', { name: 'Novo débito' })
  await form.getByText('Código', { exact: true }).click()
  await expect(form.getByRole('radio', { name: /^Código/ })).toBeChecked()
  await form.getByLabel('Título', { exact: true }).fill('Cache sem expiração')
  await form.getByLabel('Serviço', { exact: true }).fill('checkout')
  await form.getByRole('button', { name: /Criar débito/ }).click()
  await expect(
    page.getByRole('button', { name: 'Cache sem expiração', exact: true }).first()
  ).toBeVisible()

  await page.getByRole('button', { name: 'Ações: TODO de 2024' }).click()
  await page.getByRole('menuitem', { name: 'Aceitar risco' }).click()
  await expect(scanned).toHaveCount(0)
  await expect.poll(() => apis.debts.debtsOf('acme')[0]?.status).toBe('accepted')
})

test('sends an owner to GitHub and switches a repository', async ({ page }) => {
  await createAcme(page)
  apis.integrations.install('acme', { id: 'i1', account: 'acme-corp' }, ['acme-corp/shop'])
  await page.route('https://github.test/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>GitHub</h1>' })
  )
  await page.getByRole('link', { name: 'Integrações' }).click()
  await page.getByRole('link', { name: 'GitHub' }).click()

  const comments = page.getByRole('switch', { name: 'Comentar PRs em acme-corp/shop' })
  await comments.click()
  await expect(comments).toHaveAttribute('aria-checked', 'true')

  await page.getByRole('button', { name: 'Conectar outra conta' }).click()
  await expect(page).toHaveURL(/^https:\/\/github\.test\/apps\/pitaiya\/installations\/new\?state=/)
})
