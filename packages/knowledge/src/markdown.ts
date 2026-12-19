import type { Nodes, Root } from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { gfm } from 'micromark-extension-gfm'

export function parseMarkdown(text: string): Root {
  return fromMarkdown(text, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
}

/** The node and everything inside it, in reading order. */
export function descendants(node: Nodes): Nodes[] {
  const children: Nodes[] = 'children' in node ? node.children : []
  return [node, ...children.flatMap(descendants)]
}
