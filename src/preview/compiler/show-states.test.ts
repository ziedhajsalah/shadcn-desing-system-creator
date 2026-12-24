import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { compileCss } from "./compile-css"
import { showStates } from "./show-states"

const HOVER = `:is(:hover, [data-shown-state="hover"])`

describe("showStates", () => {
  it.each([
    [".a:hover {}", `.a${HOVER} {}`],
    [".a:focus {}", `.a:is(:focus, [data-shown-state="focus"]) {}`],
    [
      ".a:focus-visible {}",
      `.a:is(:focus-visible, [data-shown-state="focus"]) {}`,
    ],
    [
      ".a:focus-within {}",
      `.a:is(:focus-within, [data-shown-state="focus"]) {}`,
    ],
    // The forms that Tailwind makes of group-hover:, [a]:hover:, not-hover:,
    // dark:hover: and hover:before:.
    [".a:is(:where(.group):hover *) {}", `.a:is(:where(.group)${HOVER} *) {}`],
    [".a:is(a):hover {}", `.a:is(a)${HOVER} {}`],
    [".a:not(:hover) {}", `.a:not(${HOVER}) {}`],
    [".a:is(.dark *):hover {}", `.a:is(.dark *)${HOVER} {}`],
    [".a:hover::before {}", `.a${HOVER}::before {}`],
  ])("makes a sample react to %s", (css, expected) => {
    expect(showStates(css)).toBe(expected)
  })

  it.each([
    ["a name with an escaped colon", ".hover\\:bg-muted {}"],
    ["a longer name", ".a:hover-card {} .a:focus-ring {}"],
    ["another pseudo-class", ".a:active:disabled {}"],
    ["a string", `.a::after { content: "a:hover \\" :hover"; }`],
    ["a comment", "/* a:hover */"],
    ["the state of a pseudo-element", ".a::file-selector-button:hover {}"],
  ])("leaves %s alone", (_, css) => {
    expect(showStates(css)).toBe(css)
  })

  it("reacts to the state of a class with that state in its name", () => {
    expect(showStates(".hover\\:bg-muted:hover {}")).toBe(
      `.hover\\:bg-muted${HOVER} {}`
    )
  })

  // Tailwind's hover: does nothing there, and a tap must not switch it on.
  it("shows hover on a device without a mouse, but only in samples", async () => {
    const css = await compile("hover:h-[9px] focus:h-[7px]")

    expect(findBlocks(css, "@media (hover: hover)")).toContain(
      `
    .hover\\:h-\\[9px\\]${HOVER} {
      height: 9px;
    }`
    )
    expect(findBlocks(css, "@media not (hover: hover)")).toContain(
      `
    .hover\\:h-\\[9px\\][data-shown-state="hover"] {
      height: 9px;
    }`
    )
    expect(css).toContain(
      `.focus\\:h-\\[7px\\]:is(:focus, [data-shown-state="focus"])`
    )
  })

  it.each(currentCatalog.styles)(
    "changes nothing but selectors and hover blocks of $label",
    async ({ rules }) => {
      const result = await compileCss({ tokens: {}, rules })
      if (!result.ok) throw new Error(result.error.message)
      const { css } = result.value

      expect(css).toContain(HOVER)
      // Each one that is left is inside an :is() with the attribute.
      const bare = css
        .replaceAll(/:is\((:[\w-]+), \[data-shown-state="\w+"\]\)/g, "")
        .match(/(?<![\\\w:-]):(hover|focus|focus-visible)(?![\w-])/g)
      expect(bare).toBeNull()
      expect(count(css, "{")).toBe(count(css, "}"))
    }
  )
})

function count(text: string, char: string): number {
  return text.split(char).length - 1
}

/** What is in the blocks of Tailwind's output that start with this. */
function findBlocks(css: string, start: string): string {
  return css
    .split(`\n  ${start} {`)
    .slice(1)
    .map((rest) => rest.slice(0, rest.indexOf("\n  }")))
    .join("")
}

async function compile(classes: string): Promise<string> {
  const rules = { "cn-button": classes }
  const result = await compileCss({ tokens: {}, rules })
  if (!result.ok) throw new Error(result.error.message)
  return result.value.css
}
