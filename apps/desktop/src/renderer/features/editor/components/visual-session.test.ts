// @vitest-environment jsdom
import { readdirSync, readFileSync } from 'node:fs'
import { delimiter, join, relative, resolve } from 'node:path'

import { segmentBody, splitFrontmatter, type Block } from '@twig/knowledge'
import { afterEach, describe, expect, it } from 'vitest'

import { managedLanguage, rawLanguage } from '../model/editor-markdown'
import { openVisual, type VisualSession } from './visual-session'

const here = import.meta.dirname
const repository = resolve(here, '../../../../../../..')
const read = (path: string) => splitFrontmatter(readFileSync(path, 'utf8')).body

const runbook = read(join(here, '../fixtures/runbook.md'))
const documents: [string, string][] = [
  ['the runbook fixture', runbook],
  ['the same with windows lines', runbook.replace(/\r?\n/g, '\r\n')],
  ['the architecture of this repository', read(join(repository, 'docs/architecture.md'))],
  ['the handoff of this repository', read(join(repository, 'handoff/README.md'))]
]

const sessions: VisualSession[] = []
afterEach(async () => {
  await Promise.all(sessions.splice(0).map((session) => session.destroy()))
  document.body.replaceChildren()
})

async function open(body: string, onChange?: () => void) {
  const root = document.body.appendChild(document.createElement('div'))
  const session = await openVisual(root, body, { onChange })
  if (session) sessions.push(session)
  return { root, session }
}

/** Where each top level node of the editor starts. */
function topLevel(session: VisualSession) {
  const nodes: { position: number; node: typeof session.view.state.doc }[] = []
  session.view.state.doc.forEach((node, position) => nodes.push({ node, position }))
  return nodes
}

/** The end of the first editable text of a top level node, if it has one. */
function textEnd(session: VisualSession, index: number): number | undefined {
  const top = topLevel(session)[index]
  if (!top) return undefined
  if (top.node.isTextblock) {
    return top.node.type.spec.code ? undefined : top.position + top.node.nodeSize - 1
  }
  let found: number | undefined
  top.node.descendants((node, position) => {
    if (found !== undefined || !node.isTextblock || node.type.spec.code) return
    found = top.position + 1 + position + node.nodeSize - 1
  })
  return found
}

const insert = (session: VisualSession, text: string, at: number) =>
  session.view.dispatch(session.view.state.tr.insertText(text, at))

const remove = (session: VisualSession, from: number, to: number) =>
  session.view.dispatch(session.view.state.tr.delete(from, to))

const written = (block: Block) => ({ source: block.source, gap: block.gap })

/** Edits every block that has text, one at a time, and reports what went wrong. */
function editEveryBlock(session: VisualSession, body: string) {
  const before = segmentBody(body).blocks.map(written)
  const failures: string[] = []
  let edited = 0
  for (let index = 0; index < before.length; index++) {
    const end = textEnd(session, index)
    if (end === undefined) continue
    edited++
    insert(session, 'ZQX', end)
    const result = session.save()
    const after = segmentBody(result.body).blocks.map(written)
    const others = (blocks: typeof before) => blocks.filter((_, i) => i !== index)
    if (!result.exact) failures.push(`block ${index}: not exact`)
    else if (JSON.stringify(others(after)) !== JSON.stringify(others(before))) {
      failures.push(`block ${index}: another block changed`)
    } else if (!after[index]?.source.includes('ZQX')) failures.push(`block ${index}: edit lost`)
    remove(session, end, end + 3)
    if (session.save().body !== body) failures.push(`block ${index}: undoing does not restore`)
  }
  return { edited, failures }
}

describe.each(documents)('%s', (_name, body) => {
  it('opens visually and saves back byte for byte', async () => {
    const { session } = await open(body)
    expect(session).not.toBeNull()
    expect(session?.save()).toEqual({ body, exact: true })
    expect(session?.view.state.doc.childCount).toBe(segmentBody(body).blocks.length)
  })

  it('rewrites only the block that was edited', { timeout: 60_000 }, async () => {
    const { session } = await open(body)
    const { edited, failures } = editEveryBlock(session as VisualSession, body)
    expect(failures).toEqual([])
    expect(edited).toBeGreaterThan(3)
  })
})

describe('the visual editor', () => {
  const managedAt = (session: VisualSession) =>
    topLevel(session).find(({ node }) => node.attrs.language === managedLanguage)

  it('refuses to change or remove a managed block', async () => {
    const { session } = await open(runbook)
    const visual = session as VisualSession
    const managed = managedAt(visual)
    expect(managed?.node.textContent).toContain('This part is generated.')

    insert(visual, 'x', (managed?.position ?? 0) + 5)
    remove(visual, managed?.position ?? 0, (managed?.position ?? 0) + (managed?.node.nodeSize ?? 0))
    remove(visual, 0, visual.view.state.doc.content.size)

    expect(visual.save()).toEqual({ body: runbook, exact: true })
  })

  it('writes a block shown as source exactly as typed', async () => {
    const { session } = await open(runbook)
    const visual = session as VisualSession
    const html = topLevel(visual).find(({ node }) => node.textContent.startsWith('<details>'))
    insert(visual, '<!-- kept -->\n', (html?.position ?? 0) + 1)

    expect(visual.save().body).toBe(runbook.replace('<details>', '<!-- kept -->\n<details>'))
  })

  it('starts again from what it saved, keeping what was typed meanwhile', async () => {
    const { session } = await open('# A\n\n* one\n\nEnd.\n')
    const visual = session as VisualSession
    insert(visual, 'X', textEnd(visual, 0) ?? 0)
    const first = visual.prepareSave()
    insert(visual, 'Y', textEnd(visual, 2) ?? 0)

    expect(first.accept()).toBe(true)

    expect(first.body).toBe('# AX\n\n* one\n\nEnd.\n')
    expect(visual.save().body).toBe('# AX\n\n* one\n\nEnd.Y\n')
  })

  it('can be named for assistive technology', async () => {
    const root = document.body.appendChild(document.createElement('div'))
    const session = await openVisual(root, 'Hello\n', { label: 'Texto' })
    sessions.push(session as VisualSession)
    expect(root.querySelector('[role="textbox"]')?.getAttribute('aria-label')).toBe('Texto')
  })

  it('reports changes', async () => {
    let changes = 0
    const { session } = await open('Hello\n', () => changes++)
    insert(session as VisualSession, '!', 6)
    expect(changes).toBe(1)
  })

  it('shows HTML from the document as text, never as elements', async () => {
    const { root, session } = await open(
      'Hi <img src="x" onerror="alert(1)"> there\n\n<script>alert(1)</script>\n'
    )
    expect(session).not.toBeNull()
    expect(root.querySelector('script, img[onerror], img[src="x"]')).toBeNull()
  })

  it('opens an empty document', async () => {
    const { session } = await open('\n')
    expect(session?.save()).toEqual({ body: '\n', exact: true })
  })

  it('does not follow links', async () => {
    const { root } = await open('[away](https://example.com)\n')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    root.querySelector('a')?.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
  })
})

// Real documents stay where they are: point this at folders to check them.
//   TWIG_ROUNDTRIP_DIRS="C:/repo-a/docs;C:/repo-b" pnpm --filter @twig/desktop test
const folders = process.env.TWIG_ROUNDTRIP_DIRS?.split(delimiter).filter(Boolean) ?? []

function markdownFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) {
      return /^(node_modules|\..*|out|dist|release|coverage)$/.test(entry.name)
        ? []
        : markdownFiles(path)
    }
    return entry.name.endsWith('.md') ? [path] : []
  })
}

describe.runIf(folders.length > 0)('real documents', () => {
  it('survive opening and editing', { timeout: 600_000 }, async () => {
    const report: string[] = []
    let files = 0
    let textOnly = 0
    let blocks = 0
    let shownAsSource = 0
    let edited = 0
    for (const folder of folders) {
      for (const file of markdownFiles(folder)) {
        files++
        const body = read(file)
        const name = relative(folder, file)
        const { session } = await open(body)
        if (!session) {
          textOnly++
          report.push(`${name}: only editable as text`)
          continue
        }
        if (session.save().body !== body) report.push(`${name}: changed without edits`)
        const original = segmentBody(body).blocks
        blocks += original.length
        shownAsSource += topLevel(session).filter(
          ({ node }, index) =>
            node.attrs.language === rawLanguage && original[index]?.kind === 'markdown'
        ).length
        const result = editEveryBlock(session, body)
        edited += result.edited
        report.push(...result.failures.map((failure) => `${name}: ${failure}`))
        await sessions.pop()?.destroy()
        document.body.replaceChildren()
      }
    }
    console.log(
      `${files} files, ${textOnly} text only, ${blocks} blocks, ${edited} edited, ` +
        `${shownAsSource} shown as source because the editor would change them\n` +
        report.join('\n')
    )
    expect(report.filter((line) => line.includes('without edits'))).toEqual([])
  })
})
