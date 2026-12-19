import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

import { _electron, expect, type ElectronApplication, type Page } from '@playwright/test'
import { createFakeApis } from '@twig/api-client/testing'
import { createFakeIdentity, serveFakeIdentity } from '@twig/feature-auth/testing'

const appFolder = resolve(__dirname, '..')
const account = { email: 'teste@twig.test', password: 'dev-only-value' }
const identityServers = /^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//
// Whatever the fake does not answer stays on this machine.
const noGoogle = '--host-resolver-rules=MAP *.googleapis.com ~NOTFOUND'

/** Whose ID token of the fake identity this is, as the real APIs read it. */
export function subjectOf(token: string): string | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  const { sub } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub: string }
  return sub.replace(/^uid-/, '')
}

/** A throwaway folder holding a profile of the app and sample repositories. */
export async function sandbox(files: Record<string, string>) {
  const root = await mkdtemp(join(tmpdir(), 'twig-e2e-'))
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true })
    await writeFile(join(root, path), content)
  }
  return root
}

// The profile may stay locked for a moment after the app is gone.
export const remove = (root: string) =>
  rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })

export interface Running {
  app: ElectronApplication
  page: Page
  /** Errors of the page, including anything the content security policy blocked. */
  errors: string[]
  /** Whether the app opened without asking for a login. */
  remembered: boolean
}

/**
 * Starts the end to end build, or the packaged one named by TWIG_APP_PATH, in
 * Portuguese and against a fake identity server. Nobody has to sign in.
 */
export async function start(root: string, { unreachable = false } = {}): Promise<Running> {
  const packaged = process.env['TWIG_APP_PATH']
  const flags = [`--user-data-dir=${join(root, 'profile')}`, noGoogle]
  const app = await _electron.launch(
    packaged ? { executablePath: packaged, args: flags } : { args: [appFolder, ...flags] }
  )
  if (unreachable) await app.context().route(identityServers, (route) => route.abort())
  else await serveFakeIdentity(app.context(), createFakeIdentity([account]))
  // Someone signed in reaches the APIs at once. A test that needs data serves its own on top.
  await createFakeApis(subjectOf).serve(app.context())
  const page = await app.firstWindow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.evaluate(() => localStorage.setItem('twig.language', 'pt-BR'))
  await page.reload()
  const signedIn = page.getByRole('button', { name: 'Sair' })
  await expect(signedIn.or(page.getByRole('button', { name: 'Entrar' }))).toBeVisible()
  return { app, page, errors, remembered: await signedIn.isVisible() }
}

/** Signs in through the header, as the person would. */
export async function signIn({ page }: Running) {
  await page.getByRole('button', { name: 'Entrar' }).click()
  const dialog = page.getByRole('dialog', { name: 'Entrar na conta' })
  await dialog.getByLabel('E-mail').fill(account.email)
  await dialog.getByLabel('Senha').fill(account.password)
  await dialog.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
}

/** Answers the next folder dialog without showing it. */
export async function chooseFolder(app: ElectronApplication, folder: string) {
  await app.evaluate(({ dialog }, chosen) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [chosen] })
  }, folder)
}

/** Adds a repository to the list, as the person would. */
export async function openRepository({ app, page }: Running, folder: string) {
  await chooseFolder(app, folder)
  await page.getByRole('button', { name: 'Abrir repositório' }).click()
  await expect(
    page.getByRole('button', { name: `Remover ${basename(folder)} da lista` })
  ).toBeVisible()
}

export async function screenshot(page: Page, name: string) {
  const folder = process.env['TWIG_SCREENSHOTS']
  if (folder) await page.screenshot({ path: join(folder, `${name}.png`) })
}
