import {
  Editor,
  editorViewCtx,
  editorViewOptionsCtx,
  parserCtx,
  remarkStringifyOptionsCtx,
  rootCtx,
  serializerCtx
} from '@milkdown/kit/core'
import { clipboard } from '@milkdown/kit/plugin/clipboard'
import { history } from '@milkdown/kit/plugin/history'
import { commonmark, remarkPreserveEmptyLinePlugin } from '@milkdown/kit/preset/commonmark'
import { gfm } from '@milkdown/kit/preset/gfm'
import type { Node } from '@milkdown/kit/prose/model'
import { Plugin } from '@milkdown/kit/prose/state'
import type { EditorView } from '@milkdown/kit/prose/view'
import { $prose, getMarkdown, replaceAll } from '@milkdown/kit/utils'
import { segmentBody } from '@twig/knowledge'

import { fromEditorMarkdown, managedLanguage } from '../model/editor-markdown'
import { merge, type Merge } from '../model/merge'
import { opensFaithfully, planVisual } from '../model/visual'

export interface VisualOptions {
  /** The name of the text field. */
  label?: string
  onChange?: () => void
  /** Shows the text without letting it change. */
  readOnly?: boolean
}

export interface PendingSave extends Merge {
  /**
   * Says the text was written: from now on, it is the original. False when the
   * editor cannot go on from it and the document must be opened again.
   */
  accept(): boolean
}

export interface VisualSession {
  view: EditorView
  /** The text to write below the frontmatter for what the editor holds now. */
  save(): Merge
  /** The same, for a text that is about to be written. */
  prepareSave(): PendingSave
  destroy(): Promise<void>
}

// An empty paragraph must not turn into a "<br />" in someone's repository.
const preset = commonmark.filter(
  (plugin) =>
    plugin !== remarkPreserveEmptyLinePlugin.plugin &&
    plugin !== remarkPreserveEmptyLinePlugin.options
)

function managedText(doc: Node): string {
  const found: string[] = []
  doc.descendants((node) => {
    if (node.attrs.language === managedLanguage) found.push(node.textContent)
  })
  return JSON.stringify(found)
}

/**
 * Opens a document body in the visual editor, or returns null when it can only
 * be edited as text.
 */
export async function openVisual(
  root: HTMLElement,
  body: string,
  options: VisualOptions = {}
): Promise<VisualSession | null> {
  let loaded = false

  const guard = $prose(
    () =>
      new Plugin({
        filterTransaction: (transaction, state) =>
          !loaded ||
          !transaction.docChanged ||
          managedText(transaction.doc) === managedText(state.doc),
        view: () => ({
          update: (view, previous) => {
            if (loaded && !view.state.doc.eq(previous.doc)) options.onChange?.()
          }
        }),
        props: {
          // The document is untrusted: its links are text here, not navigation.
          handleDOMEvents: {
            click: (_view, event) => {
              if ((event.target as Element).closest('a')) event.preventDefault()
              return false
            }
          }
        }
      })
  )

  const editor = await Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root)
      ctx.update(editorViewOptionsCtx, (view) => ({
        ...view,
        ...(options.readOnly && { editable: () => false }),
        attributes: {
          role: 'textbox',
          'aria-multiline': 'true',
          ...(options.readOnly ? { 'aria-readonly': 'true' } : {}),
          ...(options.label ? { 'aria-label': options.label } : {})
        }
      }))
      ctx.update(remarkStringifyOptionsCtx, (stringify) => ({
        ...stringify,
        bullet: '-' as const,
        rule: '-' as const
      }))
    })
    .use(preset)
    .use(gfm)
    .use(history)
    .use(clipboard)
    .use(guard)
    .create()

  const destroy = async () => {
    await editor.destroy()
  }
  let original = segmentBody(body)
  const markdown = planVisual(original, (text) =>
    editor.action((ctx) => ctx.get(serializerCtx)(ctx.get(parserCtx)(text)))
  )
  if (markdown !== null) editor.action(replaceAll(markdown, true))
  const written = () => fromEditorMarkdown(editor.action(getMarkdown()))
  let baseline = written()
  if (markdown === null || !opensFaithfully(original, baseline)) {
    await destroy()
    return null
  }
  loaded = true

  return {
    view: editor.action((ctx) => ctx.get(editorViewCtx)),
    save: () => merge(original, baseline, written()),
    prepareSave: () => {
      const current = written()
      const result = merge(original, baseline, current)
      return {
        ...result,
        accept: () => {
          const saved = segmentBody(result.body)
          if (!result.exact || !opensFaithfully(saved, current)) return false
          original = saved
          baseline = current
          return true
        }
      }
    },
    destroy
  }
}
