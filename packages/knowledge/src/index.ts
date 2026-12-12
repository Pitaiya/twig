export {
  joinBody,
  lineEnding,
  sameManagedBlocks,
  sameMeaning,
  segmentBody,
  type Block,
  type BlockKind,
  type Body
} from './body'
export { splitFrontmatter, type SplitDocument } from './frontmatter'
export { descendants, parseMarkdown } from './markdown'
export {
  buildGraph,
  type DocumentNode,
  type Edge,
  type Graph,
  type GraphData,
  type GraphProblem,
  type RepositorySource,
  type ServiceNode
} from './graph'
export { criticalities, readManifest, type Criticality, type Manifest } from './manifest'
export {
  documentStatuses,
  documentTypes,
  readNote,
  relations,
  type DocumentStatus,
  type DocumentType,
  type Note,
  type Relation
} from './note'
export type { Problem } from './values'
