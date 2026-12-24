import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { compileCss } from "@/preview/compiler/compile-css"
import { splitRules } from "./split-rules"
import type { CssRule } from "./split-rules"

describe("splitRules", () => {
  it("gives the rules in their order", () => {
    const css = `
      @layer theme, utilities;
      :root { --a: 1; --b: 2; }
      @property --c { syntax: "*"; inherits: false; }
      @keyframes spin { from { top: 0; } to { top: 1px; } }`

    expect(splitRules(css)).toEqual([
      { text: "@layer theme, utilities;", group: null },
      { text: ":root { --a: 1; --b: 2; }", group: null },
      {
        text: `@property --c { syntax: "*"; inherits: false; }`,
        group: null,
      },
      {
        text: "@keyframes spin { from { top: 0; } to { top: 1px; } }",
        group: null,
      },
    ])
  })

  it("gives the rules inside a group, also in groups inside it", () => {
    const hover = "@media (hover: hover) { .b:hover { top: 0; } }"
    const layer = `@layer utilities { .a { top: 0; } ${hover} .c { top: 0; } }`

    expect(splitRules(`${layer} .d { top: 0; }`)).toEqual([
      {
        text: layer,
        group: {
          condition: "@layer utilities",
          rules: [
            { text: ".a { top: 0; }", group: null },
            {
              text: hover,
              group: {
                condition: "@media (hover: hover)",
                rules: [{ text: ".b:hover { top: 0; }", group: null }],
              },
            },
            { text: ".c { top: 0; }", group: null },
          ],
        },
      },
      { text: ".d { top: 0; }", group: null },
    ])
  })

  it.each([
    [`a double quoted text`, `.a::after { content: "} .b { ;"; }`],
    [`a single quoted text`, `.a::after { content: '} .b { ;'; }`],
    [`a text with a quote`, `.a::after { content: "\\"} .b {"; }`],
    [`a class name`, `.\\[content\\:\\"\\}\\;\\{\\"\\] { top: 0; }`],
    [`a comment`, `.a { /* } .b { ; " */ top: 0; }`],
  ])("skips brackets in %s", (_, rule) => {
    expect(splitRules(`${rule}\n.next { top: 0; }`)).toEqual([
      { text: rule, group: null },
      { text: ".next { top: 0; }", group: null },
    ])
  })

  it.each(currentCatalog.styles)(
    "loses nothing of what $label compiles to",
    async ({ rules }) => {
      const result = await compileCss({ tokens: {}, rules })
      if (!result.ok) throw new Error(result.error.message)
      const { css } = result.value

      expect(withoutSpaces(join(splitRules(css)))).toBe(withoutSpaces(css))
    }
  )
})

function join(rules: ReadonlyArray<CssRule>): string {
  return rules
    .map(({ text, group }) =>
      group ? `${group.condition} { ${join(group.rules)} }` : text
    )
    .join("\n")
}

function withoutSpaces(css: string): string {
  return css.replace(/\s+/g, "")
}
