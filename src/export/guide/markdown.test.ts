import { describe, expect, it } from "vitest"
import { inlineCode, plainText, table } from "./markdown.server"
import { findAll, readMarkdown, readTables, textOf } from "./test-markdown"

/** Text that would be something else if Markdown read it. */
const HOSTILE: ReadonlyArray<string> = [
  "<img src=//example.com/a.png onerror=alert(1)>",
  "</code><script>alert(1)</script>",
  "<!-- the rest is hidden",
  "![a picture](https://example.com/a.png)",
  "[Install](https://example.com)",
  "<https://example.com>",
  "https://example.com and www.example.com",
  "[a]: https://example.com",
  "**bold** _italic_ ~~struck~~ `code`",
  "a | b || c",
  "a \\| b \\\\| c \\",
  "`",
  "`` ` ``",
  "```sh",
  "# title #",
  "&lt;b&gt; &copy; &#60;",
  "$x$ :smile:",
  "Acme _.,&+()-",
]

/** These end the line, so they become a space. */
const LINE_BREAKS: ReadonlyArray<string> = [
  "a\n\n# b",
  "a\r\n| b |",
  "a\u2028b",
  "a\u0000b",
]

const asOneLine = (text: string) => text.replace(/[\s\p{C}]+/gu, " ")

it.each([...HOSTILE, ...LINE_BREAKS])(
  "plainText keeps %j what it is",
  async (text) => {
    const file = await readMarkdown(`# An ${plainText(text)} b\n\nEnd\n`)

    expect(file.children?.map(({ type }) => type)).toEqual([
      "heading",
      "paragraph",
    ])
    expect(file.children?.[0]?.children?.map(({ type }) => type)).toEqual([
      "text",
    ])
    expect(textOf(file.children![0]!)).toBe(`An ${asOneLine(text)} b`)
  }
)

describe("inlineCode keeps what it is in a line and in a table:", () => {
  it.each([...HOSTILE, ...LINE_BREAKS])("%j", async (text) => {
    const code = inlineCode(text)
    const line = await readMarkdown(`An ${code} b\n`)
    const cells = await readMarkdown(
      `${table(
        ["A", "B"],
        [
          [code, "1"],
          [code, code],
        ]
      )}\n\nEnd\n`
    )

    expect(textOf(line)).toBe(`An ${asOneLine(text)} b`)
    expect(readTables(cells)).toEqual([
      [
        ["A", "B"],
        [asOneLine(text), "1"],
        [asOneLine(text), asOneLine(text)],
      ],
    ])
    for (const type of ["link", "image", "strong", "emphasis", "delete"]) {
      expect(findAll(cells, type)).toEqual([])
    }
    const tags = findAll(cells, "html").map(({ value }) => value)
    expect(tags.filter((tag) => !/^<\/?code>$/.test(tag ?? ""))).toEqual([])
  })
})

it("table is easy to read as text too", () => {
  expect(table(["Name", "B"], [["a", "long"], ["b"]])).toBe(
    [
      "| Name | B    |",
      "| ---- | ---- |",
      "| a    | long |",
      "| b    |      |",
    ].join("\n")
  )
})
