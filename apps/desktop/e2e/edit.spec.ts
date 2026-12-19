import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { expect, test } from '@playwright/test'

import { openRepository, remove, sandbox, screenshot, start, type Running } from './app'
import { overview, repositories } from './fixtures'

let root: string
let file: string
let running: Running
let closed: boolean

test.beforeEach(async () => {
  root = await sandbox(repositories)
  file = join(root, 'payments/docs/overview.md')
  running = await start(root)
  closed = false
  running.app.on('close', () => (closed = true))

  const { page } = running
  await openRepository(running, join(root, 'payments'))
  await page.locator('.react-flow__node', { hasText: 'payments' }).click()
  await page
    .getByRole('button', { name: /Visão do pagamento/ })
    .first()
    .click()
  await expect(page.getByRole('textbox', { name: 'Texto do documento' })).toBeVisible()
})

test.afterEach(async () => {
  if (!closed) {
    // A test that failed with an unsaved edit would otherwise never close.
    const gone = running.app.waitForEvent('close')
    await running.app.evaluate(({ app }) => app.exit(0)).catch(() => undefined)
    await gone
  }
  await remove(root)
})

const disk = () => readFile(file, 'utf8')

async function typeAfter(text: string, addition: string) {
  const { page } = running
  await page.getByRole('textbox', { name: 'Texto do documento' }).getByText(text).click()
  await page.keyboard.press('End')
  await page.keyboard.type(addition)
}

test('edits a paragraph and changes nothing else in the file', async () => {
  const { page, errors } = running
  const save = page.getByRole('button', { name: 'Salvar', exact: true })
  await expect(save).toBeDisabled()

  await typeAfter('Fim do documento.', ' Editado.')
  await expect(page.getByText('Alterações não salvas')).toBeVisible()
  await screenshot(page, 'editing')
  await page.keyboard.press('Control+s')

  await expect(page.getByText('Salvo', { exact: true })).toBeVisible()
  const edited = overview.replace('Fim do documento.', 'Fim do documento. Editado.')
  expect(await disk()).toBe(edited)

  // The editor goes on from what it wrote.
  await page.keyboard.type(' De novo.')
  await save.click()
  await expect.poll(disk).toBe(edited.replace('Editado.', 'Editado. De novo.'))
  expect(errors).toEqual([])
})

test('keeps the block that belongs to Pitaiya locked', async () => {
  const { page } = running
  await typeAfter('Resumo gerado.', 'mudado')
  await expect(page.getByRole('button', { name: 'Salvar', exact: true })).toBeDisabled()
  await expect(page.getByRole('textbox', { name: 'Texto do documento' })).not.toContainText(
    'mudado'
  )
})

test('shows a change made on disk instead of overwriting it', async () => {
  const { page, errors } = running
  await typeAfter('Fim do documento.', ' Meu.')
  const theirs = overview.replace('Registra a transação.', 'Registra tudo.')
  await writeFile(file, theirs)

  await page.keyboard.press('Control+s')
  const dialog = page.getByRole('dialog', { name: 'O arquivo mudou no disco' })
  await expect(dialog.getByRole('list', { name: 'Diferenças' })).toContainText('Registra tudo.')
  await screenshot(page, 'conflict')
  expect(await disk()).toBe(theirs)

  await dialog.getByRole('button', { name: 'Descartar as minhas e abrir a do disco' }).click()
  await expect(page.getByText('Registra tudo.')).toBeVisible()
  await expect(page.getByText('Alterações não salvas')).toBeHidden()
  expect(errors).toEqual([])
})

test('does not close over an unsaved edit without asking', async () => {
  const { app, page } = running
  await typeAfter('Fim do documento.', ' Meu.')
  const close = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.close())
  const dialog = page.getByRole('dialog', { name: 'Descartar alterações?' })

  await close()
  await dialog.getByRole('button', { name: 'Continuar editando' }).click()
  await expect(page.getByText('Alterações não salvas')).toBeVisible()

  await close()
  const gone = app.waitForEvent('close')
  await dialog.getByRole('button', { name: 'Descartar' }).click()
  await gone
  expect(await disk()).toBe(overview)
})
