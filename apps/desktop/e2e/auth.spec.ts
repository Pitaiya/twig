import { expect, test } from '@playwright/test'

import { remove, sandbox, signIn, start, type Running } from './app'

let root: string
let running: Running | undefined

test.beforeEach(async () => {
  root = await sandbox({})
})

test.afterEach(async () => {
  await running?.app.close()
  running = undefined
  await remove(root)
})

async function reopen(options?: { unreachable: boolean }) {
  await running?.app.close()
  running = await start(root, options)
  return running
}

test('opens without an account', async () => {
  const { page, errors, remembered } = await reopen()
  expect(remembered).toBe(false)
  await expect(page.getByRole('heading', { name: 'Nenhum repositório aberto' })).toBeVisible()
  await expect(page.getByLabel('Senha')).toBeHidden()
  expect(errors).toEqual([])
})

test('signs in and remembers the person, with or without the server', async () => {
  const first = await reopen()
  await signIn(first)
  expect(first.errors).toEqual([])

  const second = await reopen()
  expect(second.remembered).toBe(true)
  expect(second.errors).toEqual([])

  expect((await reopen({ unreachable: true })).remembered).toBe(true)
})

test('forgets the account on signing out', async () => {
  const first = await reopen()
  await signIn(first)
  await first.page.getByRole('button', { name: 'Sair' }).click()
  await expect(first.page.getByRole('button', { name: 'Entrar' })).toBeVisible()

  expect((await reopen()).remembered).toBe(false)
})
