// Demonstration data for development builds without any API address: the
// fakes of the tests answer in place of the network, filled for whoever signs
// in. Loaded only by development builds (see main.tsx).
import { apiUrls, createFakeApis, providerUrl, type FakeApis } from '@twig/api-client/testing'

const day = 24 * 60 * 60 * 1000
const isoDay = (offset: number) => new Date(Date.now() + offset * day).toISOString().slice(0, 10)

function call(apis: FakeApis, email: string, method: string, path: string, body: object) {
  return apis.provider.respond({
    method,
    url: `${providerUrl}${path}`,
    authorization: `Bearer ${email}`,
    text: JSON.stringify(body)
  }).body as Record<string, string>
}

function join(apis: FakeApis, owner: string, email: string, organization: string, role: string) {
  const invited = call(apis, owner, 'POST', `/v1/organizations/${organization}/invitations`, {
    email,
    role
  })
  call(apis, email, 'POST', '/v1/invitations/accept', {
    invitation_token: invited['invitation_token']
  })
}

function seed(apis: FakeApis, email: string) {
  call(apis, email, 'POST', '/v1/organizations', { id: 'pitaiya', name: 'Pitaiya' })
  apis.provider.activate('pitaiya')
  join(apis, email, 'bruno@pitaiya.dev', 'pitaiya', 'owner')
  join(apis, email, 'carla@pitaiya.dev', 'pitaiya', 'member')
  join(apis, email, 'diego@pitaiya.dev', 'pitaiya', 'member')
  join(apis, email, 'elisa@agencia.com', 'pitaiya', 'member')

  // An organization of someone else, still waiting for activation.
  call(apis, 'bruno@acme.dev', 'POST', '/v1/organizations', { id: 'acme-labs', name: 'Acme Labs' })
  join(apis, 'bruno@acme.dev', email, 'acme-labs', 'member')

  const links = (done: number, total: number) =>
    Array.from({ length: total }, (_, index) => ({
      provider: 'jira',
      key: `TASK-${index + 1}`,
      url: `https://pitaiya.atlassian.net/browse/TASK-${index + 1}`,
      type: index === 0 ? 'story' : 'subtask',
      done: index < done
    }))
  const debts: Array<Record<string, unknown> & { id: string; title: string }> = [
    {
      id: 'demo-1',
      title: 'SQL montado com concatenação de string',
      severity: 'critical',
      kind: 'code',
      service_ids: ['billing-api'],
      repo: 'pitaiya/billing-api',
      location: { file: 'src/repositories/user.ts', line: 42 },
      due_date: isoDay(-8),
      links: links(1, 3)
    },
    {
      id: 'demo-2',
      origin: 'manual',
      title: 'Revisão de segurança: segredos fora do cofre',
      description: 'Quatro serviços leem segredos de variáveis de ambiente sem rotação.',
      severity: 'critical',
      kind: 'assessment',
      service_ids: ['auth-service', 'billing-api', 'web', 'reports'],
      repo: 'pitaiya/auth-service',
      due_date: isoDay(9),
      links: links(2, 7)
    },
    {
      id: 'demo-3',
      origin: 'manual',
      title: 'Timeout fixo no cliente HTTP',
      severity: 'high',
      kind: 'code',
      service_ids: ['billing-api'],
      repo: 'pitaiya/billing-api',
      location: { file: 'src/lib/http/client.ts', line: 118 },
      due_date: isoDay(-3),
      links: links(4, 4)
    },
    {
      id: 'demo-4',
      origin: 'manual',
      title: 'Exportação de faturas só em CSV',
      description: 'Clientes pedem PDF; hoje o suporte monta o arquivo na mão.',
      severity: 'high',
      kind: 'product',
      service_ids: ['billing-api'],
      repo: 'pitaiya/billing-api',
      due_date: isoDay(6)
    },
    {
      id: 'demo-5',
      title: 'Dependência com vulnerabilidade conhecida',
      severity: 'high',
      kind: 'code',
      service_ids: ['web'],
      repo: 'pitaiya/web',
      location: { file: 'package.json' },
      due_date: isoDay(14)
    },
    {
      id: 'demo-6',
      origin: 'manual',
      title: 'Trocar o moment.js por Intl',
      severity: 'medium',
      kind: 'code',
      service_ids: ['web'],
      repo: 'pitaiya/web',
      location: { file: 'src/utils/dates.ts', line: 3 },
      due_date: isoDay(22)
    },
    {
      id: 'demo-7',
      origin: 'manual',
      title: 'Onboarding sem convite para o time',
      description: 'A pessoa cria a organização e não tem como chamar o resto do time.',
      severity: 'medium',
      kind: 'product',
      service_ids: [],
      links: links(0, 2)
    },
    {
      id: 'demo-8',
      origin: 'manual',
      title: 'Revisão de arquitetura: filas sem dono',
      description: 'Duas filas não têm time responsável nem alerta de atraso.',
      severity: 'low',
      kind: 'assessment',
      service_ids: ['billing-api', 'reports']
    },
    {
      id: 'demo-9',
      title: 'TODO sem dono no formatador de datas',
      severity: 'low',
      kind: 'code',
      service_ids: ['reports'],
      location: { file: 'src/utils/format.ts', line: 9 }
    },
    {
      id: 'demo-10',
      title: 'Teste instável no fluxo de pagamento',
      severity: 'medium',
      kind: 'code',
      service_ids: ['billing-api'],
      repo: 'pitaiya/billing-api',
      location: { file: 'test/checkout.spec.ts', line: 77 },
      status: 'accepted'
    },
    {
      id: 'demo-11',
      origin: 'manual',
      title: 'Logs sem correlação entre serviços',
      severity: 'low',
      kind: 'assessment',
      service_ids: ['web', 'billing-api'],
      status: 'resolved'
    }
  ]
  for (const debt of debts) apis.debts.addScanned('pitaiya', debt as never)

  apis.integrations.install('pitaiya', { id: 'inst-1', account: 'pitaiya' }, [
    'pitaiya/billing-api',
    'pitaiya/auth-service',
    'pitaiya/web',
    'pitaiya/reports'
  ])
  apis.integrations.install(
    'pitaiya',
    { id: 'inst-2', account: 'ana-lima', account_type: 'user', status: 'suspended' },
    ['ana-lima/dotfiles']
  )
  for (const repository of apis.integrations.repositoriesOf('pitaiya').slice(0, 3)) {
    repository.settings.pull_request_comments = true
    repository.settings.check_run = repository.full_name !== 'pitaiya/auth-service'
  }
}

/** The fake APIs, filled the first time each person calls them. */
export function createDemo() {
  const apis = createFakeApis((token) => token || null)
  const seeded = new Set<string>()

  async function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined)
    )
    const email = headers.get('authorization')?.replace(/^Bearer /, '')
    if (email && !seeded.has(email)) {
      seeded.add(email)
      seed(apis, email)
    }
    // Slow enough to see the loading states, fast enough not to bother.
    await new Promise((resolve) => setTimeout(resolve, 350))
    return apis.fetch(input, init)
  }

  return { urls: apiUrls, fetch }
}
