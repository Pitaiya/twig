import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { createFolderStore } from './folder-store'
import { createWorkspace } from './workspace'

let root: string
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'twig-workspace-'))
})
afterEach(() => rm(root, { recursive: true, force: true }))

async function files(entries: Record<string, string | Buffer>) {
  for (const [path, content] of Object.entries(entries)) {
    await mkdir(dirname(join(root, path)), { recursive: true })
    await writeFile(join(root, path), content)
  }
}

const manifest = (id: string, extra = '') =>
  `schema_version: 1\nid: ${id}\nkind: service\nstack: []\n${extra}`
const note = (id: string, service: string) =>
  `---\nschema_version: 1\nid: ${id}\ntype: service\ntitle: ${id}\nservice: ${service}\n---\n\n# ${id}\n`

const workspace = () => createWorkspace(createFolderStore(join(root, 'data', 'repositories.json')))

async function paySample() {
  await files({
    'pay/service.yaml': manifest('pay', 'context:\n  docs_dir: knowledge\n'),
    'pay/knowledge/overview.md': note('overview', 'pay'),
    'pay/knowledge/deep/refunds.md': note('refunds', 'pay'),
    'pay/knowledge/plain.md': '# Plain\n',
    'pay/knowledge/node_modules/x.md': note('dependency', 'pay'),
    'pay/knowledge/.hidden/x.md': note('hidden', 'pay'),
    'pay/docs/elsewhere.md': note('elsewhere', 'pay'),
    'outside/secret.md': note('secret', 'pay')
  })
  return join(root, 'pay')
}

describe('createWorkspace', () => {
  it('starts empty', async () => {
    const snapshot = await workspace().snapshot()
    expect(snapshot.repositories).toEqual([])
    expect(snapshot.graph.services).toEqual([])
  })

  it('reads the documents of an added repository and remembers it', async () => {
    const folder = await paySample()
    await workspace().add(folder)

    const snapshot = await workspace().snapshot()
    expect(snapshot.repositories).toEqual([{ key: expect.any(String), name: 'pay', folder }])
    expect(snapshot.graph.services.map((node) => node.id)).toEqual(['pay'])
    expect(snapshot.graph.documents.map((node) => node.path)).toEqual([
      'knowledge/deep/refunds.md',
      'knowledge/overview.md'
    ])
    expect(snapshot.graph.problems).toEqual([])
  })

  it('does not add a repository twice and can forget it', async () => {
    const folder = await paySample()
    const app = workspace()
    await app.add(folder)
    const twice = await app.add(`${folder}/`)
    expect(twice.repositories).toHaveLength(1)

    const after = await app.remove(twice.repositories[0]?.key ?? '')
    expect(after.repositories).toEqual([])
    await expect(readFile(join(folder, 'service.yaml'), 'utf8')).resolves.toContain('pay')
  })

  it('gives a document split into header and body', async () => {
    const app = workspace()
    await app.add(await paySample())

    const content = await app.read('pay:overview')
    expect(content).toEqual({
      id: 'pay:overview',
      path: 'knowledge/overview.md',
      header: expect.stringMatching(/^---\n[\s\S]*---\n$/),
      body: '\n# overview\n',
      version: expect.stringMatching(/^[0-9a-f]{64}$/)
    })
  })

  it('reads only documents it listed', async () => {
    const app = workspace()
    await app.add(await paySample())
    await expect(app.read('pay:secret')).rejects.toThrow('unknown-document')
    await expect(app.read('../outside/secret.md')).rejects.toThrow('unknown-document')
  })

  it('never follows a link out of the repository', async () => {
    const folder = await paySample()
    await symlink(join(root, 'outside'), join(folder, 'knowledge', 'link'), 'junction')
    await files({
      'sly/service.yaml': manifest('sly'),
      'sly/keep.txt': ''
    })
    await symlink(join(root, 'outside'), join(root, 'sly', 'docs'), 'junction')

    const app = workspace()
    await app.add(folder)
    const { graph } = await app.add(join(root, 'sly'))

    expect(graph.documents.map((node) => node.id)).not.toContain('pay:secret')
    expect(graph.problems).toContainEqual(
      expect.objectContaining({ path: 'docs', code: 'outside-repository' })
    )
  })

  it('leaves out files it cannot keep intact', async () => {
    await files({
      'big/service.yaml': manifest('big'),
      'big/docs/huge.md': note('huge', 'big') + 'x'.repeat(1024 * 1024),
      'big/docs/latin.md': Buffer.from(note('latin', 'big') + 'caf\xe9', 'latin1')
    })
    const { graph } = await workspace().add(join(root, 'big'))

    expect(graph.documents).toEqual([])
    expect(graph.problems.map((problem) => `${problem.path} ${problem.code}`)).toEqual([
      'docs/huge.md too-large',
      'docs/latin.md not-utf8'
    ])
  })

  it('keeps the byte order mark in the header', async () => {
    await files({
      'bom/service.yaml': manifest('bom'),
      'bom/docs/a.md': `\uFEFF${note('a', 'bom')}`
    })
    const app = workspace()
    await app.add(join(root, 'bom'))
    expect((await app.read('bom:a')).header.startsWith('\uFEFF---')).toBe(true)
  })

  // Writing thousands of files is slow on a busy machine.
  it('stops after too many documents', { timeout: 60_000 }, async () => {
    await files({ 'many/service.yaml': manifest('many') })
    await mkdir(join(root, 'many/docs'))
    await Promise.all(
      Array.from({ length: 2001 }, (_, n) => writeFile(join(root, `many/docs/${n}.md`), ''))
    )
    const { graph } = await workspace().add(join(root, 'many'))
    expect(graph.problems).toContainEqual(expect.objectContaining({ code: 'too-many' }))
  })

  it.each(['gone', 'empty'])('keeps listing a repository that is %s', async (name) => {
    if (name === 'empty') await mkdir(join(root, name))
    const snapshot = await workspace().add(join(root, name))
    expect(snapshot.repositories.map((entry) => entry.name)).toEqual([basename(join(root, name))])
    expect(snapshot.graph.problems.map((problem) => problem.code)).toEqual([
      name === 'gone' ? 'unreadable' : 'no-manifest'
    ])
  })

  it.each(['not json', '{"version":1,"folders":[3]}'])(
    'starts over from a saved list like %s',
    async (saved) => {
      await files({ 'data/repositories.json': saved })
      expect((await workspace().snapshot()).repositories).toEqual([])
    }
  )
})
