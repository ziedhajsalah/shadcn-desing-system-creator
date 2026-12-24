/*
 * Text that a design brings can be from a stranger. These functions show it as it
 * is, and it never becomes anything else in the Markdown file, such as HTML, a link
 * or the end of a table.
 */

/** Text in the middle of a line. */
export function plainText(text: string): string {
  // Every sign that Markdown reads there. The others, such as "(" and "-", only
  // mean something after one of these or at the start of a line.
  return toLine(text).replace(/[!-'*./:-@[-`{-~]/g, String.raw`\$&`)
}

/** Text as code, in a line or in the cell of a table. */
export function inlineCode(text: string): string {
  const line = toLine(text)
  if (/^[^`|\\]+$/.test(line)) return `\`${line}\``
  // A backtick ends the code, and "|" the cell. As numbers, they do not.
  const safe = line.replace(
    /[^\p{L}\p{M}\p{N} ]/gu,
    (sign) => `&#${sign.codePointAt(0)};`
  )
  return `<code>${safe}</code>`
}

/** The cells have to be Markdown already, without a "|". */
export function table(
  header: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string>>
): string {
  const widths = header.map((title, column) =>
    Math.max(title.length, ...rows.map((row) => row[column]?.length ?? 0))
  )
  const write = (cells: ReadonlyArray<string>) =>
    `| ${widths.map((width, column) => (cells[column] ?? "").padEnd(width)).join(" | ")} |`

  const line = widths.map((width) => "-".repeat(width))
  return [header, line, ...rows].map(write).join("\n")
}

export function list(items: ReadonlyArray<string>): string {
  return items.map((item) => `- ${item}`).join("\n")
}

function toLine(text: string): string {
  return text.replace(/[\s\p{C}\p{Z}]+/gu, " ").trim()
}
