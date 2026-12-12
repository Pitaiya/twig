import { join } from 'node:path'

import { expect, test } from '@playwright/test'

import { openRepository, remove, sandbox, screenshot, start, type Running } from './app'
import { repositories } from './fixtures'

let root: string
let running: Running

test.beforeEach(async () => {
  root = await sandbox(repositories)
  running = await start(root)
})

test.afterEach(async () => {
  await running.app.close()
  await remove(root)
})

test('reads repositories, draws the graph and shows a document', async () => {
  const { page, errors } = running
  for (const name of ['payments', 'checkout']) await openRepository(running, join(root, name))

  const graph = page.locator('.react-flow__node')
  await expect(graph).toHaveCount(3)
  // Two relations between the same pair share one line.
  await expect(page.locator('.react-flow__edge')).toHaveCount(2)
  await screenshot(page, 'graph')

  await page.locator('.react-flow__node', { hasText: 'payments' }).click()
  await expect(graph).toHaveCount(4)
  await screenshot(page, 'service')

  const panel = page.getByRole('complementary', { name: 'Serviço payments' })
  await panel.getByRole('button', { name: /Visão do pagamento/ }).click()
  await expect(page.getByRole('heading', { name: 'Como funciona' })).toBeVisible()
  await screenshot(page, 'document')

  expect(errors).toEqual([])
})

test('gives the page no way into the machine', async () => {
  const { page } = running
  const reach = await page.evaluate(() => ({
    node: typeof (window as { require?: unknown }).require,
    process: typeof (window as { process?: unknown }).process,
    api: Object.keys(window.twig).sort()
  }))
  expect(reach).toEqual({
    node: 'undefined',
    process: 'undefined',
    api: [
      'addRepository',
      'getWorkspace',
      'platform',
      'readDocument',
      'removeRepository',
      'saveDocument'
    ]
  })
})
