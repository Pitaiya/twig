// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { apiUrls, type FakeApis } from '@twig/api-client/testing'
import { fakeApis, openApp, seedMember, seedOrganization } from './test-support'

const ana = 'ana@pitaiya.dev'
const bruno = 'bruno@pitaiya.dev'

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

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const dialog = async (name: string | RegExp) => within(await screen.findByRole('dialog', { name }))

async function signIn(email: string) {
  await userEvent.type(await screen.findByLabelText('E-mail'), email)
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
  await click('Entrar')
}

/** Signs out from the menu of the person and signs in as someone else. */
async function switchTo(email: string) {
  // The person at the bottom of the sidebar, not a member of the table.
  const person = (await screen.findAllByRole('button', { name: /@/ })).find(
    (button) => !button.hasAttribute('aria-label')
  )
  await userEvent.click(person as HTMLElement)
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Sair' }))
  await signIn(email)
}

async function createOrganization(name: string, id?: string) {
  await click('Criar organização')
  const form = await dialog('Criar organização')
  await userEvent.type(form.getByLabelText('Nome'), name)
  if (id !== undefined) {
    await userEvent.clear(form.getByLabelText('Endereço'))
    await userEvent.type(form.getByLabelText('Endereço'), id)
  }
  await userEvent.click(form.getByRole('button', { name: 'Criar organização' }))
  return form
}

async function invite(email: string) {
  await click('Convidar pessoas')
  const form = await dialog('Convidar pessoas')
  await userEvent.type(form.getByLabelText('E-mails'), email)
  await userEvent.click(form.getByRole('button', { name: 'Gerar convite' }))
  const done = await dialog('Convite gerado')
  const value = done.getByLabelText(`Código de ${email}`).textContent ?? ''
  await userEvent.click(done.getByRole('button', { name: 'Pronto' }))
  return value
}

/** Pastes a code, sees the organization and joins it. */
async function accept(code: string, join = true) {
  await click('Entrar com convite')
  const form = await dialog('Entrar com convite')
  await userEvent.type(form.getByLabelText('Código ou link do convite'), code)
  await userEvent.click(form.getByRole('button', { name: 'Continuar' }))
  if (join) await userEvent.click(await form.findByRole('button', { name: /^Entrar em / }))
  return form
}

async function memberAction(email: string, action: string) {
  await click(`Ações: ${email}`)
  await userEvent.click(await screen.findByRole('menuitem', { name: action }))
}

describe('organization', () => {
  it('says that the organizations could not load when their API has no address', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    openApp('/organization', { api: {} })
    await signIn(ana)
    expect(await screen.findByText('Não conseguimos carregar suas organizações')).toBeDefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ms-provider'))
    expect(screen.queryByRole('button', { name: 'Criar organização' })).toBeNull()
  })

  it('creates an organization, owned by who created it and waiting for activation', async () => {
    openApp('/organization')
    await signIn(ana)
    expect(await screen.findByText('Você ainda não faz parte de uma organização')).toBeDefined()

    const form = await createOrganization('Pitaiya Labs')
    expect(await form.findByText('Pitaiya Labs está criada')).toBeDefined()
    await userEvent.click(form.getByRole('button', { name: 'Agora não' }))
    expect(await screen.findByRole('heading', { name: /Pitaiya Labs$/, level: 1 })).toBeDefined()
    expect(screen.getByText(/você é Dono/)).toBeDefined()
    expect(screen.getAllByText('Aguardando ativação').length).toBeGreaterThan(0)
    expect(apis.provider.roleOf(ana, 'pitaiya-labs')).toBe('owner')
    expect(screen.getByDisplayValue('pitaiya-labs')).toBeDefined()
  })

  it('explains an identifier that is malformed or taken', async () => {
    seedOrganization(apis, bruno, 'acme', 'Acme')
    openApp('/organization')
    await signIn(ana)
    const form = await createOrganization('Acme', 'Acme Ltda')
    expect(await form.findByText(/Use letras minúsculas/)).toBeDefined()
    await userEvent.clear(form.getByLabelText('Endereço'))
    await userEvent.type(form.getByLabelText('Endereço'), 'acme')
    await userEvent.click(form.getByRole('button', { name: 'Criar organização' }))
    expect(await form.findByText('twig.app/acme já está em uso. Tente acme-time.')).toBeDefined()
    expect(document.activeElement).toBe(form.getByLabelText('Endereço'))
  })

  it('goes on to invite the team right after creating', async () => {
    const history = openApp('/organization')
    await signIn(ana)
    const form = await createOrganization('Globex')
    await userEvent.click(await form.findByRole('button', { name: 'Convidar pessoas' }))
    await vi.waitFor(() => expect(history.location.search).toContain('tab=members'))
    const invite = await screen.findByRole('dialog', { name: 'Convidar pessoas' })
    expect(document.activeElement).toBe(within(invite).getByLabelText('E-mails'))
    await userEvent.click(within(invite).getByRole('button', { name: 'Cancelar' }))
    await vi.waitFor(() => expect(history.location.search).not.toContain('invite'))
  })

  it('invites several people at once, and marks the e-mails it cannot invite', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    seedMember(apis, ana, bruno, 'acme')
    openApp('/organization?tab=members')
    await signIn(ana)
    await click('Convidar pessoas')
    const form = await dialog('Convidar pessoas')
    await userEvent.type(form.getByLabelText('E-mails'), `carla@x.dev, ${bruno} diego@x{Enter}`)
    expect(
      form.getByText('1 e-mail inválido · 1 já é membro. Tire os marcados para continuar.')
    ).toBeDefined()
    await userEvent.click(form.getByRole('button', { name: 'Gerar convite' }))
    expect(screen.queryByRole('dialog', { name: 'Convite gerado' })).toBeNull()
    await userEvent.click(form.getByRole('button', { name: `Tirar ${bruno}` }))
    await userEvent.click(form.getByRole('button', { name: 'Tirar diego@x' }))
    await userEvent.type(form.getByLabelText('E-mails'), 'elisa@x.dev')
    await userEvent.click(form.getByLabelText(/Dono/))
    await userEvent.click(form.getByRole('button', { name: 'Gerar 2 convites' }))
    const done = await dialog('2 convites gerados')
    expect(done.getByLabelText('Código de carla@x.dev').textContent).toMatch(/^invitation-/)
    expect(done.getByLabelText('Código de elisa@x.dev')).toBeDefined()
    expect(done.getByRole('button', { name: 'Copiar todos' })).toBeDefined()
  })

  it('shows the organization before joining, and explains an expired invitation', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/organization?tab=members')
    await signIn(ana)
    const first = await invite(bruno)
    const second = await invite(bruno)
    apis.provider.expire(second)

    await switchTo(bruno)
    let form = await accept(`https://app.twig.dev/?invitation=${second}`, false)
    expect(
      await form.findByText('Esse convite venceu. Peça um novo a quem convidou.')
    ).toBeDefined()
    await userEvent.keyboard('{Escape}')

    form = await accept(first, false)
    expect(await form.findByText('Acme')).toBeDefined()
    expect(form.getByText(/1 pessoa · convite de ana@pitaiya.dev/)).toBeDefined()
    expect(form.getByText(/Você entra como Membro/)).toBeDefined()
    await userEvent.click(form.getByRole('button', { name: 'Usar outro código' }))
    expect(form.getByLabelText('Código ou link do convite')).toBeDefined()
  })

  it('brings a person in by invitation, showing each only what is theirs', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/organization?tab=members')
    await signIn(ana)
    expect(
      await screen.findByText('1 pessoa. Donos convidam, removem e mudam as integrações.')
    ).toBeDefined()
    const code = await invite(bruno)

    await switchTo(bruno)
    expect(await screen.findByText('Você ainda não faz parte de uma organização')).toBeDefined()
    await accept(code)

    expect(await screen.findByRole('heading', { name: /Acme$/, level: 1 })).toBeDefined()
    expect(screen.getByText(/você é Membro/)).toBeDefined()
    await userEvent.click(screen.getByRole('tab', { name: 'Membros' }))
    expect(await screen.findByText(ana)).toBeDefined()
    expect(screen.getByText('Só donos convidam e removem pessoas.')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Convidar pessoas' })).toBeNull()
    expect(screen.queryByRole('button', { name: `Ações: ${ana}` })).toBeNull()
  })

  it('refuses a code that is not for the person', async () => {
    openApp('/organization')
    await signIn(bruno)
    const form = await accept('invitation-nope', false)
    expect(
      await form.findByText('Esse convite não existe ou não é para o e-mail da sua conta.')
    ).toBeDefined()
  })

  it('removes a member only after confirmation, and lets a member leave', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    seedMember(apis, ana, bruno, 'acme')
    openApp('/organization?tab=members')
    await signIn(ana)

    await memberAction(bruno, 'Remover da organização')
    let confirm = await dialog(`Remover ${bruno}?`)
    await userEvent.click(confirm.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText(bruno)).toBeDefined()
    await memberAction(bruno, 'Remover da organização')
    confirm = await dialog(`Remover ${bruno}?`)
    await userEvent.click(confirm.getByRole('button', { name: 'Remover da organização' }))
    await vi.waitFor(() => expect(screen.queryByText(bruno)).toBeNull())
    expect(apis.provider.roleOf(bruno, 'acme')).toBeNull()

    seedMember(apis, ana, bruno, 'acme')
    await switchTo(bruno)
    expect(await screen.findByRole('heading', { name: /Acme$/, level: 1 })).toBeDefined()
    await userEvent.click(screen.getByRole('tab', { name: 'Geral' }))
    await click('Sair')
    confirm = await dialog('Sair de Acme?')
    await userEvent.click(confirm.getByRole('button', { name: 'Sair da organização' }))
    expect(await screen.findByText('Você ainda não faz parte de uma organização')).toBeDefined()
  })

  it('does not leave an organization without an owner', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/organization')
    await signIn(ana)
    await click('Sair')
    const confirm = await dialog('Sair de Acme?')
    await userEvent.click(confirm.getByRole('button', { name: 'Sair da organização' }))
    expect(await screen.findByText(/O último dono não pode sair/)).toBeDefined()
    expect(apis.provider.roleOf(ana, 'acme')).toBe('owner')
  })

  it('asks for the identifier before deleting, which is not built yet', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/organization')
    await signIn(ana)
    await click('Excluir')
    const confirm = await dialog('Excluir Acme?')
    const remove = confirm.getByRole('button', { name: 'Excluir organização' }) as HTMLButtonElement
    expect(remove.disabled).toBe(true)
    await userEvent.type(confirm.getByLabelText('Digite acme para confirmar'), 'acme')
    expect(remove.disabled).toBe(false)
    await userEvent.click(remove)
    expect(await screen.findByText('Excluir a organização ainda não está pronto.')).toBeDefined()
  })

  it('says when the API fails and lets the person try again', async () => {
    apis.provider.breakDown()
    openApp('/organization')
    await signIn(ana)
    expect(await screen.findByText('Não conseguimos carregar suas organizações')).toBeDefined()

    apis.provider.breakDown(false)
    await click('Tentar de novo')
    expect(await screen.findByText('Você ainda não faz parte de uma organização')).toBeDefined()
  })

  it('says when the API does not accept the session', async () => {
    seedOrganization(apis, ana, 'acme', 'Acme')
    openApp('/organization', { api: { ...apiUrls, provider: `${apiUrls.provider}/none` } })
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 401 }))
    await signIn(ana)
    expect(await screen.findByText('Sua sessão expirou')).toBeDefined()
  })
})
