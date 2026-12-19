import { expect, test } from '@playwright/test'
import { createFakeApis, providerUrl } from '@twig/api-client/testing'

import { remove, sandbox, screenshot, signIn, start, subjectOf, type Running } from './app'

const email = 'teste@twig.test'

/** A token the fakes read as the person's, to prepare them before the app opens. */
const tokenOf = (who: string) =>
  `header.${Buffer.from(JSON.stringify({ sub: `uid-${who}` })).toString('base64url')}.signature`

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

test('shows the graph of an organization and reads its documents', async () => {
  const apis = createFakeApis(subjectOf)
  apis.provider.respond({
    method: 'POST',
    url: `${providerUrl}/v1/organizations`,
    authorization: `Bearer ${tokenOf(email)}`,
    text: JSON.stringify({ id: 'acme', name: 'Acme' })
  })
  apis.context.setGraph('acme', {
    generated_at: '2026-12-05T12:00:00Z',
    repositories: [{ full_name: 'acme/payments', commit: '0123456789abcdef' }],
    services: [{ id: 'payments', present: true, criticality: 'high', repository: 'acme/payments' }],
    documents: [
      {
        id: 'payments:overview',
        service: 'payments',
        title: 'Visão do pagamento',
        present: true,
        type: 'service',
        path: 'docs/overview.md',
        repository: 'acme/payments'
      }
    ],
    service_edges: [],
    document_edges: [],
    problems: []
  })
  apis.context.setDocument('acme', {
    id: 'payments:overview',
    repository: 'acme/payments',
    path: 'docs/overview.md',
    commit: '0123456789abcdef',
    body: '\n# Visão do pagamento\n\n## Como cobra\n\nCobra o cartão.\n'
  })

  running = await start(root)
  await apis.serve(running.app.context())
  const { page, errors } = running
  await signIn(running)

  await page.getByLabel('Grafo de').selectOption('acme')
  await expect(page.getByText('acme/payments')).toBeVisible()
  await screenshot(page, 'organization-graph')
  await page
    .getByRole('navigation', { name: 'Serviços' })
    .getByRole('button', { name: /payments/ })
    .click()
  await page
    .getByRole('complementary', { name: 'Serviço payments' })
    .getByRole('button', { name: /Visão do pagamento/ })
    .click()

  await expect(page.getByRole('heading', { name: 'Como cobra' })).toBeVisible()
  await expect(page.getByText(/Lido de acme\/payments no commit 0123456/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Salvar' })).toBeHidden()
  await screenshot(page, 'organization-document')
  // Nothing the content security policy blocked, nothing else broken.
  expect(errors).toEqual([])
})
