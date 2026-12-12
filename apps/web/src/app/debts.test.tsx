// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrls, type FakeApis } from '@twig/api-client/testing'
import { fakeApis, openApp, seedMember, seedOrganization, signIn } from './test-support'

const ana = 'ana@pitaiya.dev'
const bruno = 'bruno@pitaiya.dev'
const title = 'Débitos técnicos'

let apis: FakeApis

beforeEach(() => {
  localStorage.setItem('twig.language', 'pt-BR')
  apis = fakeApis()
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

/** The row of a debt in the table, found by its title. */
const row = async (name: string) => {
  const button = await screen.findByRole('button', { name })
  return within(button.closest('tr') as HTMLElement)
}
/** The titles of the debts in the table, in order. */
const titles = () =>
  screen
    .queryAllByRole('row')
    .slice(1)
    .map((tr) => within(tr).queryAllByRole('button')[0]?.textContent)
const filter = (label: string, value: string) =>
  userEvent.selectOptions(within(screen.getByRole('search')).getByLabelText(label), value)
const tab = (name: RegExp) => userEvent.click(screen.getByRole('tab', { name }))

const link = (key: string, done: boolean) => ({
  provider: 'jira' as const,
  key,
  url: `https://acme.atlassian.net/browse/${key}`,
  type: 'subtask' as const,
  done
})

async function openDebt(name: string) {
  await userEvent.click(await screen.findByRole('button', { name }))
  return within(await screen.findByRole('dialog', { name }))
}

async function rowAction(name: string, action: string) {
  await userEvent.click(await screen.findByRole('button', { name: `Ações: ${name}` }))
  await userEvent.click(await screen.findByRole('menuitem', { name: action }))
}

describe('debts', () => {
  it('says that the debts could not load when their API has no address', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    openApp('/', { api: { provider: apiUrls.provider } })
    await signIn(ana, title)
    expect(await screen.findByText('Não conseguimos carregar seus débitos')).toBeDefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ms-debt-manager'))
  })

  it('offers someone without an organization to create one or accept an invitation', async () => {
    openApp('/')
    await signIn(ana, title)
    expect(await screen.findByText('Você ainda não faz parte de uma organização')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Criar organização' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Criar organização' }))
    await userEvent.type(dialog.getByLabelText('Nome'), 'Acme')
    await userEvent.click(dialog.getByRole('button', { name: 'Criar organização' }))
    await userEvent.click(await dialog.findByRole('button', { name: 'Agora não' }))
    expect(await screen.findByText('Nenhum débito por aqui')).toBeDefined()
    expect(apis.provider.roleOf(ana, 'acme')).toBe('owner')
  })

  it('lists the open debts in a table, the worst first, and filters them by the address', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 'd1', title: 'TODO vencido', severity: 'low' })
    apis.debts.addScanned('acme', {
      id: 'd2',
      title: 'Dependência vulnerável',
      severity: 'critical',
      service_ids: ['payments'],
      repo: 'acme/payments',
      location: { file: 'go.mod', line: 7 }
    })
    apis.debts.addScanned('acme', {
      id: 'd4',
      title: 'Revisão de segredos',
      severity: 'high',
      origin: 'manual',
      kind: 'assessment',
      service_ids: ['payments', 'web'],
      description: 'Segredos sem rotação.'
    })
    apis.debts.addScanned('acme', { id: 'd3', title: 'Já resolvido', status: 'resolved' })
    const history = openApp('/')
    await signIn(ana, title)

    const worst = await row('Dependência vulnerável')
    expect(titles()).toEqual(['Dependência vulnerável', 'Revisão de segredos', 'TODO vencido'])
    expect(worst.getByText('Crítica')).toBeDefined()
    expect(worst.getByRole('link', { name: 'go.mod:7' }).getAttribute('href')).toBe(
      'https://github.com/acme/payments/blob/HEAD/go.mod#L7'
    )
    expect(worst.getByRole('link', { name: 'Repositório acme/payments no GitHub' })).toBeDefined()
    const review = await row('Revisão de segredos')
    expect(review.getByText('Avaliação')).toBeDefined()
    expect(review.getByLabelText('Ver os 2 serviços')).toBeDefined()
    expect(review.getByText('Segredos sem rotação.')).toBeDefined()
    expect(screen.getByText('3 abertos')).toBeDefined()

    await filter('Severidade', 'low')
    await vi.waitFor(() => expect(titles()).toEqual(['TODO vencido']))
    expect(history.location.search).toContain('severity=low')

    await filter('Severidade', '')
    await filter('Tipo', 'assessment')
    await vi.waitFor(() => expect(titles()).toEqual(['Revisão de segredos']))
    await filter('Tipo', '')

    await tab(/Todos/)
    await vi.waitFor(() => expect(titles()).toHaveLength(4))

    const search = within(screen.getByRole('search'))
    await userEvent.type(search.getByLabelText('Serviço'), 'payments{Enter}')
    await vi.waitFor(() =>
      expect(titles()).toEqual(['Dependência vulnerável', 'Revisão de segredos'])
    )
    expect(history.location.search).toContain('service=payments')

    await filter('Origem', 'manual')
    await vi.waitFor(() => expect(titles()).toEqual(['Revisão de segredos']))
    await filter('Severidade', 'low')
    expect(await screen.findByText('Nenhum débito com esses filtros')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await vi.waitFor(() => expect(titles()).toHaveLength(4))
  })

  it('reads the filters from the address and moves between pages', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.pageSize(2)
    for (const id of ['a', 'b', 'c']) {
      apis.debts.addScanned('acme', { id, title: `Débito ${id}`, origin: 'manual' })
    }
    apis.debts.addScanned('acme', { id: 'scan', title: 'Do scan' })
    openApp('/?origin=manual&severity=bogus')
    await signIn(ana, title)

    await row('Débito a')
    expect(titles()).toEqual(['Débito a', 'Débito b'])
    expect(screen.getByText('Página 1')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }))
    await vi.waitFor(() => expect(titles()).toEqual(['Débito c']))
    expect(
      (screen.getByRole('button', { name: 'Próxima página' }) as HTMLButtonElement).disabled
    ).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Página anterior' }))
    await vi.waitFor(() => expect(titles()).toEqual(['Débito a', 'Débito b']))
  })

  it('records a debt of each type, the type first, and refuses an invalid one', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/')
    await signIn(ana, title)
    expect(await screen.findByText('Nenhum débito por aqui')).toBeDefined()

    await userEvent.click(screen.getByRole('button', { name: /Novo débito/ }))
    let dialog = within(await screen.findByRole('dialog', { name: 'Novo débito' }))
    expect(dialog.getByText('Escolha o tipo e os campos certos aparecem aqui.')).toBeDefined()
    expect(dialog.queryByLabelText('Título')).toBeNull()
    await userEvent.click(dialog.getByRole('button', { name: /Criar débito/ }))
    expect(dialog.getByText('Escolha o tipo do débito.')).toBeDefined()

    await userEvent.click(dialog.getByLabelText(/Código/))
    await userEvent.type(dialog.getByLabelText('Linha'), '4')
    await userEvent.click(dialog.getByRole('button', { name: /Criar débito/ }))
    expect(dialog.getByText('Digite um título de até 200 caracteres.')).toBeDefined()
    expect(dialog.getByText('Um débito de código pertence a exatamente um serviço.')).toBeDefined()
    expect(dialog.getByText(/informe o arquivo/)).toBeDefined()
    // The focus goes to the first field that is wrong.
    expect(document.activeElement).toBe(dialog.getByLabelText('Título'))

    await userEvent.type(dialog.getByLabelText('Título'), 'Cache sem expiração')
    await userEvent.type(dialog.getByLabelText('Serviço'), 'checkout')
    await userEvent.type(dialog.getByLabelText(/^Arquivo/), 'src/cache.ts')
    await userEvent.click(dialog.getByRole('button', { name: /Severidade: Média/ }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Alta' }))
    await userEvent.type(dialog.getByLabelText(/^Prazo/), '2026-12-01')
    await userEvent.click(dialog.getByRole('button', { name: /Criar débito/ }))

    const recorded = await row('Cache sem expiração')
    expect(recorded.getByText('Alta')).toBeDefined()
    expect(recorded.getByText('Manual')).toBeDefined()
    expect(recorded.getByText('src/cache.ts:4')).toBeDefined()
    expect(recorded.getByText('Vencido')).toBeDefined()
    expect(await screen.findByText('Débito criado: Cache sem expiração')).toBeDefined()
    expect(apis.debts.debtsOf('acme')[0]).toMatchObject({
      kind: 'code',
      service_ids: ['checkout'],
      severity: 'high',
      location: { file: 'src/cache.ts', line: 4 },
      due_date: '2026-12-01',
      created_by: ana
    })

    // C opens it again, and "create another" keeps it open with the same type.
    await userEvent.keyboard('c')
    dialog = within(await screen.findByRole('dialog', { name: 'Novo débito' }))
    await userEvent.click(dialog.getByLabelText(/Avaliação/))
    expect(dialog.queryByLabelText(/^Arquivo/)).toBeNull()
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Criar outro em seguida' }))
    await userEvent.type(dialog.getByLabelText('Título'), 'Revisão de acesso')
    await userEvent.type(dialog.getByLabelText('Serviços'), 'auth, web, checkout')
    await userEvent.keyboard('{Control>}{Enter}{/Control}')
    expect(await screen.findByText('Débito criado: Revisão de acesso')).toBeDefined()
    expect(apis.debts.debtsOf('acme')[1]).toMatchObject({
      kind: 'assessment',
      service_ids: ['auth', 'web', 'checkout']
    })
    expect((dialog.getByLabelText('Título') as HTMLInputElement).value).toBe('')
    expect((dialog.getByLabelText(/Avaliação/) as HTMLInputElement).checked).toBe(true)
  })

  it('keeps the draft when the form closes, and asks before discarding it', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/')
    await signIn(ana, title)
    await userEvent.click(await screen.findByRole('button', { name: /Novo débito/ }))
    let dialog = within(await screen.findByRole('dialog', { name: 'Novo débito' }))
    await userEvent.click(dialog.getByLabelText(/Produto/))
    await userEvent.type(dialog.getByLabelText('Título'), 'Reembolso manual')
    expect(dialog.getByText('Rascunho guardado')).toBeDefined()
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await userEvent.click(screen.getByRole('button', { name: /Novo débito/ }))
    dialog = within(await screen.findByRole('dialog', { name: 'Novo débito' }))
    expect((dialog.getByLabelText('Título') as HTMLInputElement).value).toBe('Reembolso manual')
    await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Continuar editando' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Descartar' }))
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await userEvent.click(screen.getByRole('button', { name: /Novo débito/ }))
    dialog = within(await screen.findByRole('dialog', { name: 'Novo débito' }))
    expect(dialog.queryByLabelText('Título')).toBeNull()
    await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }))
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(apis.debts.debtsOf('acme')).toEqual([])
  })

  it('changes a manual debt, and deletes it only after confirmation', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 'm1', title: 'Fila sem limite', origin: 'manual' })
    openApp('/')
    await signIn(ana, title)

    const dialog = await openDebt('Fila sem limite')
    await userEvent.clear(dialog.getByLabelText('Título'))
    await userEvent.type(dialog.getByLabelText('Título'), 'Fila com limite errado')
    await userEvent.click(dialog.getByRole('button', { name: 'Salvar' }))
    await row('Fila com limite errado')

    await rowAction('Fila com limite errado', 'Excluir')
    let confirm = within(await screen.findByRole('dialog', { name: 'Excluir 1 débito?' }))
    await userEvent.click(confirm.getByRole('button', { name: 'Cancelar' }))
    expect(apis.debts.debtsOf('acme')).toHaveLength(1)

    await rowAction('Fila com limite errado', 'Excluir')
    confirm = within(await screen.findByRole('dialog', { name: 'Excluir 1 débito?' }))
    await userEvent.click(confirm.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Nenhum débito por aqui')).toBeDefined()
    expect(apis.debts.debtsOf('acme')).toEqual([])
  })

  it('resolves a manual debt from its row, and suggests it when every task is done', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 'm1', title: 'Log verboso', origin: 'manual' })
    apis.debts.addScanned('acme', {
      id: 'm2',
      title: 'Timeout fixo',
      origin: 'manual',
      links: [link('TASK-1', true), link('TASK-2', true)]
    })
    apis.debts.addScanned('acme', {
      id: 's1',
      title: 'Em andamento',
      links: [link('TASK-3', true), link('TASK-4', false), link('TASK-5', false)]
    })
    openApp('/')
    await signIn(ana, title)

    expect(
      (await row('Em andamento')).getByLabelText('1 de 3 tarefas concluídas no kanban')
    ).toBeDefined()
    await rowAction('Log verboso', 'Marcar como resolvido')
    expect(await screen.findByText('Débito resolvido.')).toBeDefined()
    await vi.waitFor(() => expect(apis.debts.debtsOf('acme')[0]?.status).toBe('resolved'))

    await userEvent.click((await row('Timeout fixo')).getByRole('button', { name: 'Resolver' }))
    await vi.waitFor(() => expect(apis.debts.debtsOf('acme')[1]?.status).toBe('resolved'))
    await vi.waitFor(() => expect(titles()).toEqual(['Em andamento']))
  })

  it('lets a person accept a debt of the scan and set its due date, not resolve it', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    seedMember(apis, ana, bruno, 'acme')
    apis.debts.addScanned('acme', {
      id: 's1',
      title: 'TODO de 2024',
      description: 'O TODO venceu em 2024.',
      repo: 'acme/shop'
    })
    apis.debts.addScanned('acme', { id: 's2', title: 'Sumiu', status: 'resolved' })
    openApp('/')
    // A member changes debts too.
    await signIn(bruno, title)

    let dialog = await openDebt('TODO de 2024')
    expect(dialog.getByText('O TODO venceu em 2024.')).toBeDefined()
    expect(dialog.getByRole('link', { name: 'acme/shop' })).toBeDefined()
    expect(dialog.queryByLabelText('Título')).toBeNull()
    await userEvent.type(dialog.getByLabelText('Prazo'), '2027-03-01')
    await userEvent.click(dialog.getByRole('button', { name: 'Salvar prazo' }))
    await vi.waitFor(() => expect(apis.debts.debtsOf('acme')[0]?.due_date).toBe('2027-03-01'))
    expect(await (await row('TODO de 2024')).findByText(/mar/)).toBeDefined()

    await rowAction('TODO de 2024', 'Aceitar risco')
    expect(await screen.findByText('Nenhum débito por aqui')).toBeDefined()

    await tab(/Aceitos/)
    dialog = await openDebt('TODO de 2024')
    await userEvent.click(dialog.getByRole('button', { name: 'Reabrir débito' }))
    await vi.waitFor(() => expect(apis.debts.debtsOf('acme')[0]?.status).toBe('open'))

    await tab(/Resolvidos/)
    await userEvent.click(await screen.findByRole('button', { name: 'Ações: Sumiu' }))
    expect(screen.queryByRole('menuitem', { name: 'Marcar como resolvido' })).toBeNull()
    expect(screen.queryByRole('menuitem', { name: 'Excluir' })).toBeNull()
    await userEvent.keyboard('{Escape}')
    dialog = await openDebt('Sumiu')
    expect(dialog.getByText(/O scan não encontra mais este débito/)).toBeDefined()
  })

  it('acts on many debts at once, leaving out what only the scan may do', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 's1', title: 'Do scan', severity: 'high' })
    apis.debts.addScanned('acme', { id: 'm1', title: 'Manual um', origin: 'manual' })
    apis.debts.addScanned('acme', {
      id: 'm2',
      title: 'Manual dois',
      origin: 'manual',
      severity: 'low'
    })
    const created = vi.fn(() => 'blob:debts')
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: created, revokeObjectURL: vi.fn() }))
    openApp('/')
    await signIn(ana, title)

    await row('Do scan')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Selecionar todos desta página' }))
    const bar = within(screen.getByRole('region', { name: 'Ações em massa' }))
    expect(bar.getByText('3 selecionados')).toBeDefined()

    await userEvent.click(bar.getByRole('button', { name: 'Exportar' }))
    expect(created).toHaveBeenCalledOnce()
    expect(await screen.findByText('3 débitos exportados em CSV.')).toBeDefined()

    await userEvent.click(bar.getByRole('button', { name: 'Marcar como resolvido' }))
    expect(
      await screen.findByText(
        '2 débitos resolvidos. 1 do scan ficou de fora: só o scan resolve ou exclui os dele.'
      )
    ).toBeDefined()
    await vi.waitFor(() => expect(titles()).toEqual(['Do scan']))

    await userEvent.click((await row('Do scan')).getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: 'Criar no kanban' }))
    expect(await screen.findByText('Criar tarefas no kanban ainda não está pronto.')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Aceitar risco' }))
    expect(await screen.findByText('1 débito aceito.')).toBeDefined()
    expect(apis.debts.debtsOf('acme')[0]?.status).toBe('accepted')
  })

  it('opens the import of a spreadsheet, whose reading is not built yet', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/')
    await signIn(ana, title)
    await userEvent.click(await screen.findByRole('button', { name: /Importar/ }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Importar planilha' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Escolher arquivo' }))
    expect(
      await screen.findByText('A importação de planilhas ainda não está pronta.')
    ).toBeDefined()
  })

  it('switches between the organizations of the person', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    seedOrganization(apis, ana, 'globex', 'Globex')
    apis.debts.addScanned('acme', { id: 'a', title: 'Da Acme' })
    apis.debts.addScanned('globex', { id: 'g', title: 'Da Globex' })
    // An organization of someone else in the address falls back to the first.
    const history = openApp('/?organization=initech')
    await signIn(ana, title)

    await row('Da Acme')
    expect(screen.getByText('Aguardando ativação')).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: /Aguardando ativação/ }))
    await userEvent.click(await screen.findByRole('menuitem', { name: /Globex/ }))
    await row('Da Globex')
    expect(screen.queryByRole('button', { name: 'Da Acme' })).toBeNull()
    expect(history.location.search).toContain('organization=globex')
  })

  it('says when the debts fail to load and tries again', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 'a', title: 'Voltou' })
    const fetch = apis.fetch
    let fail = true
    vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
      fail && new Request(input, init).url.startsWith(apiUrls.debts)
        ? Promise.resolve(new Response('{}', { status: 500 }))
        : fetch(input, init)
    )
    openApp('/')
    await signIn(ana, title)
    expect(await screen.findByText('Não conseguimos carregar seus débitos')).toBeDefined()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await row('Voltou')).toBeDefined()
  })

  it('explains a change the API refuses', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    apis.debts.addScanned('acme', { id: 'm1', title: 'Manual', origin: 'manual' })
    openApp('/')
    await signIn(ana, title)
    const dialog = await openDebt('Manual')
    // Meanwhile the service only takes a status and a due date for it.
    apis.debts.debtsOf('acme')[0]!.origin = 'scan'
    await userEvent.type(dialog.getByLabelText('Título'), ' novo')
    await userEvent.click(dialog.getByRole('button', { name: 'Salvar' }))
    expect(await dialog.findByText(/A API recusou a mudança/)).toBeDefined()
  })
})
