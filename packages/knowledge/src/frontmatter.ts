export interface SplitDocument {
  /** The frontmatter with its fences, exactly as written. May be empty. */
  header: string
  body: string
}

const frontmatter = /^---\r?\n(?:[\s\S]*?\r?\n)??---(?:\r?\n|$)/

/** Separates the frontmatter from the text without changing a byte. */
export function splitFrontmatter(text: string): SplitDocument {
  const mark = text.startsWith('\uFEFF') ? 1 : 0
  const length = mark + (frontmatter.exec(text.slice(mark))?.[0].length ?? 0)
  return { header: text.slice(0, length), body: text.slice(length) }
}
