import { chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { SaveResult } from '../../shared/api'
import { createFolderStore } from './folder-store'
import { createWorkspace, type Workspace } from './workspace'

const header = '---\nschema_version: 1\nid: a\ntype: service\ntitle: A\nservice: pay\n---\n'
const managed = '<!-- pitaiya:begin summary -->\n\nGenerated.\n\n<!-- pitaiya:end summary -->'
const body = `\n# A\n\n${managed}\n\nText.\n`

let root: string
let file: string
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'twig-save-'))
  await mkdir(join(root, 'pay/docs'), { recursive: true })
  await writeFile(
    join(root, 'pay/service.yaml'),
    'schema_version: 1\nid: pay\nkind: service\nstack: []\n'
  )
  file = join(root, 'pay/docs/a.md')
})
afterEach(async () => {
  await chmod(file, 0o644).catch(() => undefined)
  await rm(root, { recursive: true, force: true })
})

async function opened(text: string = header + body) {
  await writeFile(file, text)
  const workspace = createWorkspace(createFolderStore(join(root, 'repositories.json')))
  await workspace.add(join(root, 'pay'))
  return { workspace, document: await workspace.read('pay:a') }
}

const disk = () => readFile(file, 'utf8')

function saved(result: SaveResult) {
  if (result.status !== 'saved') throw new Error(`not saved: ${JSON.stringify(result)}`)
  return result.document
}

const save = (workspace: Workspace, version: string, text: string) =>
  workspace.save({ id: 'pay:a', version, body: text })

describe('saving a document', () => {
  it('writes the body below the header, which stays byte for byte', async () => {
    const original = `\uFEFF${header}${body}`.replace(/\n/g, '\r\n')
    const { workspace, document } = await opened(original)
    const next = document.body.replace('Text.', 'Other text, ação.')

    const result = saved(await save(workspace, document.version, next))

    expect(await readFile(file)).toEqual(
      Buffer.from(original.replace('Text.', 'Other text, ação.'))
    )
    expect(result).toEqual(await workspace.read('pay:a'))
    expect(result.version).not.toBe(document.version)
    expect(await readdir(join(root, 'pay/docs'))).toEqual(['a.md'])
  })

  it('shows what is on disk instead of overwriting a change', async () => {
    const { workspace, document } = await opened()
    const theirs = header + body.replace('Text.', 'Theirs.')
    await writeFile(file, theirs)

    const result = await save(workspace, document.version, body.replace('Text.', 'Mine.'))

    expect(result).toMatchObject({
      status: 'conflict',
      document: { body: body.replace('Text.', 'Theirs.') }
    })
    expect(await disk()).toBe(theirs)
  })

  it('lets only one of two saves of the same version through', async () => {
    const { workspace, document } = await opened()
    const results = await Promise.all(
      ['One.', 'Two.'].map((text) => save(workspace, document.version, body.replace('Text.', text)))
    )
    expect(results.map((result) => result.status)).toEqual(['saved', 'conflict'])
    expect(await disk()).toContain('One.')
  })

  it.each([
    ['changed', body.replace('Generated.', 'Mine.')],
    ['removed', body.replace(`${managed}\n\n`, '')],
    ['added', `${body}\n<!-- pitaiya:begin x -->\n<!-- pitaiya:end x -->\n`]
  ])('refuses a body with a Pitaiya block %s', async (_name, next) => {
    const { workspace, document } = await opened()
    await expect(save(workspace, document.version, next)).resolves.toEqual({
      status: 'managed-changed'
    })
    expect(await disk()).toBe(header + body)
  })

  it('keeps the text apart from a header that ends the file', async () => {
    const { workspace, document } = await opened(header.trimEnd())
    const result = saved(await save(workspace, document.version, 'New.\n'))
    expect(await disk()).toBe(`${header}New.\n`)
    expect(result.body).toBe('New.\n')
  })

  it('refuses a text larger than it can read back', async () => {
    const { workspace, document } = await opened()
    await expect(save(workspace, document.version, body + 'é'.repeat(600_000))).resolves.toEqual({
      status: 'failed',
      reason: 'too-large'
    })
    expect(await disk()).toBe(header + body)
  })

  it('does not bring back a document that was deleted', async () => {
    const { workspace, document } = await opened()
    await rm(file)
    await expect(save(workspace, document.version, body)).resolves.toEqual({
      status: 'failed',
      reason: 'missing'
    })
    expect(await readdir(join(root, 'pay/docs'))).toEqual([])
  })

  it('leaves a read-only file alone', async () => {
    const { workspace, document } = await opened()
    await chmod(file, 0o444)
    await expect(save(workspace, document.version, body.replace('Text.', 'x'))).resolves.toEqual({
      status: 'failed',
      reason: 'unwritable'
    })
    expect(await disk()).toBe(header + body)
  })
})
