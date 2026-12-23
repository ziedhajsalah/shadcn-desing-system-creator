import { COLOR_TOKEN_IDS, SHARED_TOKEN_IDS } from "@/domain/catalog"
import type { CompiledDesignSystem } from "@/export/exporter.server"
import { inlineCode, table } from "@/export/guide/markdown.server"

type Theme = Pick<CompiledDesignSystem, "design" | "tokens">

export function colorTable({ design, tokens: { light, dark } }: Theme): string {
  const edits = design.tokens
  return withMarks(
    ["Variable", "Light", "Dark"],
    COLOR_TOKEN_IDS.map((id) => ({
      cells: [`--${id}`, light[id], dark[id]],
      changed: [
        Object.hasOwn(edits.light, id) && "light",
        Object.hasOwn(edits.dark, id) && "dark",
      ]
        .filter(Boolean)
        .join(" and "),
    }))
  )
}

/** Radius, spacing, fonts and shadows. */
export function sharedTable({ design, tokens: { shared } }: Theme): string {
  return withMarks(
    ["Variable", "Value"],
    SHARED_TOKEN_IDS.map((id) => ({
      cells: [`--${id}`, shared[id]],
      changed: Object.hasOwn(design.tokens.shared, id) ? "yes" : "",
    }))
  )
}

interface Row {
  readonly cells: ReadonlyArray<string>
  /** What the design changes here. Empty for nothing. */
  readonly changed: string
}

/** The column with the marks is only there when it has any. */
function withMarks(
  header: ReadonlyArray<string>,
  rows: ReadonlyArray<Row>
): string {
  const hasMarks = rows.some(({ changed }) => changed !== "")
  return table(
    hasMarks ? [...header, "Changed"] : header,
    rows.map(({ cells, changed }) => [
      ...cells.map(inlineCode),
      ...(hasMarks ? [changed] : []),
    ])
  )
}
