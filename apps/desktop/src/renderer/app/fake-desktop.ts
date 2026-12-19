// A stand-in for the main process in tests, built with the real graph rules.
import {
  buildGraph,
  sameManagedBlocks,
  splitFrontmatter,
  type RepositorySource
} from '@twig/knowledge'

import type { DesktopApi, DocumentContent, Repository, Snapshot } from '../../shared/api'

const manifest = (id: string, extra = '') =>
  `schema_version: 1\nid: ${id}\nkind: service\nstack: []\n${extra}`

const note = (id: string, title: string, service: string, text: string, extra = '') =>
  `---\nschema_version: 1\nid: ${id}\ntype: service\ntitle: ${title}\nservice: ${service}\n${extra}---\n\n${text}\n`

export const sources: RepositorySource[] = [
  {
    key: 'aaa111',
    manifest: manifest('pay', 'dependencies: [db]\ncriticality: critical\n'),
    documents: [
      {
        path: 'docs/overview.md',
        text: note('overview', 'Visão geral', 'pay', '## Como funciona\n\nCobra o cartão.')
      },
      {
        path: 'docs/refunds.md',
        text: note('refunds', 'Reembolsos', 'pay', 'Devolve.', 'links:\n  affects: [shop]\n')
      }
    ]
  },
  { key: 'bbb222', manifest: manifest('shop', 'criticality: nope\n'), documents: [] }
]

export function fakeDesktop(initial: RepositorySource[] = sources) {
  let opened = initial
  const snapshot = (): Snapshot => ({
    repositories: opened.map(({ key }): Repository => ({
      key,
      name: `repo-${key}`,
      folder: `C:/${key}`
    })),
    graph: buildGraph(opened)
  })
  // Copies: saving in one test must not change the samples of the next.
  const files = new Map<string, { path: string; text: string; revision: number }>(
    sources.flatMap((source) =>
      source.documents.map((file) => {
        const service = source.manifest?.match(/^id: (.+)$/m)?.[1]
        const id = file.text.match(/^id: (.+)$/m)?.[1]
        return [`${service}:${id}`, { ...file, revision: 1 }] as const
      })
    )
  )
  const found = (id: string) => {
    const file = files.get(id)
    if (!file) throw new Error('unknown-document')
    return file
  }
  const content = (id: string): DocumentContent => {
    const { path, text, revision } = found(id)
    return { id, path, version: `v${revision}`, ...splitFrontmatter(text) }
  }
  const write = (id: string, text: string) => {
    const file = found(id)
    file.text = text
    file.revision++
  }
  const api: DesktopApi = {
    platform: 'win32',
    getWorkspace: async () => snapshot(),
    addRepository: async () => {
      opened = sources
      return snapshot()
    },
    removeRepository: async (key) => {
      opened = opened.filter((source) => source.key !== key)
      return snapshot()
    },
    readDocument: async (id) => content(id),
    saveDocument: async ({ id, version, body }) => {
      const current = content(id)
      if (current.version !== version) return { status: 'conflict', document: current }
      if (!sameManagedBlocks(current.body, body)) return { status: 'managed-changed' }
      write(id, current.header + body)
      return { status: 'saved', document: content(id) }
    }
  }
  return Object.assign(api, {
    /** What the file holds. */
    textOf: (id: string) => found(id).text,
    /** Someone else writes the file. */
    changeOnDisk: (id: string, change: (text: string) => string) =>
      write(id, change(found(id).text))
  })
}
