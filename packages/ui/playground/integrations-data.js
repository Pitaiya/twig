// The catalog of integrations, shared by integrations.html and integration.html.
// status: connected | available | soon. Only GitHub connects for real today.
window.CATEGORIES = {
  code: 'Código',
  kanban: 'Kanban',
  chat: 'Comunicação',
  observability: 'Observabilidade',
  docs: 'Documentação'
}
window.INTEGRATIONS = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'code',
    status: 'connected',
    summary: 'Lê os repositórios, comenta os débitos novos nos PRs e cria o Check Run.',
    about:
      'O app da Pitaiya no GitHub encontra débitos no código dos repositórios que você escolher, comenta os novos em cada pull request e cria o Check Run dos débitos. O link do repositório e do arquivo aparece na tabela de débitos.',
    can: [
      ['eye', 'Ler o código dos repositórios que você escolher'],
      ['message-square', 'Comentar os débitos novos nos pull requests'],
      ['circle-check', 'Criar o Check Run dos débitos em cada PR']
    ],
    never: ['Nunca escreve no seu código, abre PRs ou faz merge'],
    meta: { by: 'Ana Lima', since: '3 nov 2026', detail: '2 contas · 14 repositórios' }
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'code',
    status: 'soon',
    summary: 'Os mesmos débitos e comentários do GitHub, nos merge requests do GitLab.'
  },
  {
    id: 'bitbucket',
    name: 'Bitbucket',
    category: 'code',
    status: 'soon',
    summary: 'Débitos encontrados nos repositórios e comentados nos pull requests.'
  },
  {
    id: 'jira',
    name: 'Jira',
    category: 'kanban',
    status: 'available',
    summary: 'Cria histórias e tarefas a partir dos débitos e acompanha o andamento.',
    about:
      'Ligue débitos a histórias e subtarefas do Jira. O andamento aparece na coluna Tarefas e, quando tudo termina, a Pitaiya sugere resolver o débito.',
    can: [
      ['square-kanban', 'Criar histórias e tarefas nos projetos que você escolher'],
      ['refresh-cw', 'Ler a situação das tarefas ligadas aos débitos']
    ],
    never: ['Nunca muda nem apaga tarefas que não foram ligadas a um débito']
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'kanban',
    status: 'available',
    summary: 'Transforma débitos em issues e mostra o progresso de cada um.',
    about:
      'Ligue débitos a issues e sub-issues do Linear. O andamento aparece na coluna Tarefas da tabela de débitos.',
    can: [
      ['square-kanban', 'Criar issues nos times que você escolher'],
      ['refresh-cw', 'Ler a situação das issues ligadas aos débitos']
    ],
    never: ['Nunca muda nem apaga issues que não foram ligadas a um débito']
  },
  {
    id: 'trello',
    name: 'Trello',
    category: 'kanban',
    status: 'soon',
    summary: 'Cartões criados a partir dos débitos, com o andamento de volta na Pitaiya.'
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'chat',
    status: 'soon',
    summary: 'Avisos de débitos críticos e de prazos vencendo num canal do time.'
  },
  {
    id: 'googlechat',
    name: 'Google Chat',
    category: 'chat',
    status: 'soon',
    summary: 'Resumo semanal e alertas de débitos no espaço do time.'
  },
  {
    id: 'sentry',
    name: 'Sentry',
    category: 'observability',
    status: 'soon',
    summary: 'Erros que se repetem viram débitos, ligados ao serviço certo.'
  },
  {
    id: 'datadog',
    name: 'Datadog',
    category: 'observability',
    status: 'soon',
    summary: 'Monitores e incidentes ligados aos débitos de cada serviço.'
  },
  {
    id: 'pagerduty',
    name: 'PagerDuty',
    category: 'observability',
    status: 'soon',
    summary: 'Incidentes que apontam para um débito aparecem junto dele.'
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'docs',
    status: 'soon',
    summary: 'Revisões e decisões do Notion ligadas aos débitos de Avaliação.'
  }
]
