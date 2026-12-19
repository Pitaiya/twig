import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import type { DocumentContent, SaveFailure } from '../../../../shared/api'
import { documentKey } from '../api/use-document'
import type { VisualSession } from '../components/visual-session'
import { fromSourceText, toSourceText } from '../model/source-text'
import { useUnsaved } from './use-unsaved'

export type Mode = 'visual' | 'source'
export type SaveProblem = 'managed' | 'unknown' | SaveFailure

export type Question =
  | { kind: 'conflict'; theirs: DocumentContent; mine: string }
  /** The visual editor cannot guarantee the text it is about to write. */
  | { kind: 'inexact'; version: string }

interface Draft {
  /** The document on disk the edit started from. */
  disk: DocumentContent
  mode: Mode
  /** The body the current surface was opened with. */
  body: string
  /** What the text area holds, in source mode. */
  text: string
  /** Changes when the visual editor must be opened again. */
  surface: number
  /** Changes made in the visual editor, and how many of them are on disk. */
  edits: number
  clean: number
  /** The visual editor cannot open this document. */
  textOnly: boolean
}

function opened(disk: DocumentContent, previous?: Draft): Draft {
  const edits = previous?.edits ?? 0
  return {
    disk,
    mode: previous?.mode ?? 'visual',
    body: disk.body,
    text: toSourceText(disk.body),
    surface: (previous?.surface ?? 0) + 1,
    edits,
    clean: edits,
    textOnly: false
  }
}

/** The state of one document being edited. */
export function useDocumentDraft(content: DocumentContent) {
  const client = useQueryClient()
  const unsaved = useUnsaved()
  const session = useRef<VisualSession | null>(null)
  const busy = useRef(false)

  const [draft, setDraft] = useState(() => opened(content))
  const [seen, setSeen] = useState(content)
  const [stale, setStale] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [problem, setProblem] = useState<SaveProblem | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)

  const dirty =
    draft.mode === 'source'
      ? fromSourceText(draft.body, draft.text) !== draft.disk.body
      : draft.body !== draft.disk.body || draft.edits !== draft.clean

  const currentBody = () =>
    draft.mode === 'source'
      ? fromSourceText(draft.body, draft.text)
      : (session.current?.save().body ?? draft.body)

  const reload = (disk: DocumentContent) => {
    setDraft((previous) => opened(disk, previous))
    setStale(false)
    setProblem(null)
  }

  // The file was read again: take it, unless that would lose an edit.
  if (content !== seen) {
    setSeen(content)
    if (content.version === draft.disk.version) setStale(false)
    else if (dirty) setStale(true)
    else reload(content)
  } else if (stale && !dirty) {
    reload(content)
  }

  useEffect(() => unsaved.watch(() => dirty && currentBody() !== draft.disk.body))

  const save = async (version = draft.disk.version, reviewed = false) => {
    if (busy.current) return
    const pending = draft.mode === 'visual' ? session.current?.prepareSave() : undefined
    // The visual editor is still opening: it holds nothing new.
    if (draft.mode === 'visual' && !pending) return
    const body = pending ? pending.body : fromSourceText(draft.body, draft.text)
    const { edits } = draft
    if (body === draft.disk.body && version === draft.disk.version) {
      setDraft((previous) => ({ ...previous, body, clean: edits }))
      return
    }
    if (pending && !pending.exact && !reviewed) {
      setQuestion({ kind: 'inexact', version })
      return
    }

    busy.current = true
    setSaving(true)
    setSaved(false)
    setProblem(null)
    const id = draft.disk.id
    const result = await window.twig.saveDocument({ id, version, body }).catch(() => null)
    busy.current = false
    setSaving(false)

    if (!result) setProblem('unknown')
    else if (result.status === 'managed-changed') setProblem('managed')
    else if (result.status === 'failed') setProblem(result.reason)
    else if (result.status === 'conflict') {
      setQuestion({ kind: 'conflict', theirs: result.document, mine: body })
    } else {
      // A read still on its way would bring back the old text.
      await client.cancelQueries({ queryKey: documentKey(id) })
      client.setQueryData(documentKey(id), result.document)
      const goesOn = pending?.accept() ?? true
      setDraft((previous) => ({
        ...previous,
        disk: result.document,
        body: result.document.body,
        surface: goesOn ? previous.surface : previous.surface + 1,
        clean: edits
      }))
      setStale(false)
      setSaved(true)
    }
  }

  return {
    draft,
    dirty,
    stale,
    saving,
    saved: saved && !dirty,
    problem,
    question,
    save,

    attach(opened: VisualSession | null) {
      session.current = opened
    },

    dismiss: () => setQuestion(null),

    takeDisk(disk: DocumentContent) {
      setQuestion(null)
      client.setQueryData(documentKey(disk.id), disk)
      reload(disk)
    },

    showSource() {
      const body = currentBody()
      setQuestion(null)
      setDraft((previous) => ({
        ...previous,
        mode: 'source',
        body,
        text: toSourceText(body),
        clean: previous.edits
      }))
    },

    showVisual() {
      const body = currentBody()
      setDraft((previous) => ({
        ...previous,
        mode: 'visual',
        body,
        surface: previous.surface + 1,
        clean: previous.edits
      }))
    },

    type: (text: string) => setDraft((previous) => ({ ...previous, text })),

    edited: () => setDraft((previous) => ({ ...previous, edits: previous.edits + 1 })),

    visualUnavailable: () =>
      setDraft((previous) => ({
        ...previous,
        mode: 'source',
        text: toSourceText(previous.body),
        textOnly: true
      }))
  }
}
