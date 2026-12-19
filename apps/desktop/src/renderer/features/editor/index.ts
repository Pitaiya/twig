import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const editorResources = { editor: { 'pt-BR': ptBR, en } }
export { DocumentReader, type DocumentReaderProps } from './components/document-reader'
export { DocumentView } from './components/document-view'
export { UnsavedProvider } from './components/unsaved-provider'
export { useUnsaved } from './hooks/use-unsaved'
