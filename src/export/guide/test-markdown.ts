import { parsers } from "prettier/plugins/markdown"

/** A part of a Markdown file, as a reader such as GitHub understands it. */
export interface MarkdownNode {
  readonly type: string
  readonly value?: string
  readonly children?: ReadonlyArray<MarkdownNode>
}

/** Test helper. Reads a Markdown file with the parser of Prettier. */
export async function readMarkdown(text: string): Promise<MarkdownNode> {
  const file: unknown = await parsers.markdown.parse(text, {} as never)
  return file as MarkdownNode
}

/** Every part of this type, wherever it is. */
export function findAll(
  node: MarkdownNode,
  type: string
): ReadonlyArray<MarkdownNode> {
  const inside = (node.children ?? []).flatMap((child) => findAll(child, type))
  return node.type === type ? [node, ...inside] : inside
}

/** What a person reads. Tags are not a part of it. */
export function textOf({ type, value, children = [] }: MarkdownNode): string {
  if (type === "html") return ""
  return value ?? children.map(textOf).join("")
}

/** The text of each cell, by table and row. */
export function readTables(
  file: MarkdownNode
): ReadonlyArray<ReadonlyArray<ReadonlyArray<string>>> {
  return findAll(file, "table").map((table) =>
    findAll(table, "tableRow").map((row) =>
      findAll(row, "tableCell").map(textOf)
    )
  )
}
