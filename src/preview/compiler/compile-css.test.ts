import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { formatShadow } from "@/domain/shadow/format-shadow"
import type { Shadow } from "@/domain/shadow/shadow"
import type { StyleRules } from "@/preview/preview-compiler"
import { compileCss } from "./compile-css"
import type { CompileInput } from "./compile-input"

describe("compileCss", () => {
  it.each(currentCatalog.styles)(
    "compiles every rule of $label",
    async ({ rules }) => {
      const css = await compile(rules)
      const ruleIds = Object.entries(rules)
        .filter(([, classes]) => classes !== "")
        .map(([ruleId]) => ruleId)

      expect(ruleIds.length).toBeGreaterThan(50)
      for (const ruleId of ruleIds) {
        expect(css).toMatch(new RegExp(`\\.${ruleId}(?![\\w-])`))
      }
    }
  )

  it("puts the rules in the components layer, below the utilities", async () => {
    const css = await compile({ "cn-button": "h-8" })

    expect(css).toContain(
      "@layer properties, theme, base, components, utilities;"
    )
    expect(css).toMatch(/@layer components \{\s*\.cn-button \{/)
  })

  it("knows the variants and animations a shadcn project has", async () => {
    const css = await compile({
      "cn-button": "dark:bg-input data-open:animate-in no-scrollbar",
    })

    expect(css).toContain(":is(.dark *)")
    expect(css).toContain(`[data-state="open"]`)
    expect(css).toContain("scrollbar-width: none")
    expect(css).toContain("animation: enter")
  })

  // If Tailwind copied one of these values, changing it would need a compile.
  it.each([
    ["rounded-lg", "border-radius: var(--radius)"],
    ["rounded-md", "border-radius: calc(var(--radius) * 0.8)"],
    ["h-8", "height: calc(var(--spacing) * 8)"],
    ["font-sans", "font-family: var(--font-sans)"],
    ["font-mono", "font-family: var(--font-mono)"],
    ["font-heading", "font-family: var(--font-heading)"],
    ...COLOR_TOKEN_IDS.map((id) => [
      `bg-${id}`,
      `background-color: var(--${id})`,
    ]),
  ])("%s reads its theme variable", async (className, declaration) => {
    expect(await compile({ "cn-button": className })).toContain(
      `${declaration};`
    )
  })

  it("lets a class recolour a shadow of the theme", async () => {
    const css = await compile(
      { "cn-button": "shadow-md shadow-red-500" },
      { "shadow-md": "0 1px 2px rgb(0 0 0 / 0.1), 0 3px blue" }
    )

    expect(css).toContain(
      "--tw-shadow: 0 1px 2px var(--tw-shadow-color, rgb(0 0 0 / 0.1)), " +
        "0 3px var(--tw-shadow-color, blue);"
    )
  })

  it("lets a class change a shadow that the editor wrote", async () => {
    const shadow: Shadow = [
      {
        x: 0,
        y: 4,
        blur: 6,
        spread: -1,
        color: { lightness: 0.6, chroma: 0.2, hue: 30, alpha: 0.4 },
        isInset: true,
      },
    ]
    const tokens = { "shadow-md": formatShadow(shadow) }

    expect(await compile({ "cn-button": "shadow-md" }, tokens)).toContain(
      "--tw-shadow: inset 0 4px 6px -1px " +
        "var(--tw-shadow-color, oklch(0.6 0.2 30 / 40%));"
    )
    expect(await compile({ "cn-button": "shadow-md/50" }, tokens)).toContain(
      "oklab(from oklch(0.6 0.2 30 / 40%) l a b / 50%)"
    )
  })

  it("shows no shadow as one that a ring can go with", async () => {
    const css = await compile(
      { "cn-button": "shadow-md ring-2" },
      { "shadow-md": formatShadow([]) }
    )

    // "none" in a list with a ring would make the browser drop both.
    expect(css).toContain("--tw-shadow: 0 0 var(--tw-shadow-color, #0000);")
  })

  it.each([
    "0 1px red; } body { display: none",
    "0 1px rgb(0 0 0",
    "0 1px red /*",
  ])("refuses the value %s for a shadow", async (value) => {
    const result = await compileCss({
      tokens: { "shadow-md": value },
      rules: { "cn-button": "shadow-md" },
    })

    expect(result).toMatchObject({
      ok: false,
      error: {
        ruleId: null,
        message: expect.stringContaining(
          "is not a complete value for shadow-md"
        ),
      },
    })
  })

  it.each([
    ["an unknown class", "h-8 foo", "foo"],
    ["an unknown variant", "hoover:h-8", "hoover:h-8"],
    ["a class that is only a marker", "group/button", "group/button"],
    ["a class that ends in a backslash", "h-8\\", "h-8\\"],
  ])("reports %s and its rule", async (_, classes, className) => {
    const result = await compileCss({
      tokens: {},
      rules: { "cn-button": "h-9", "cn-badge": classes },
    })

    expect(result).toEqual({
      ok: false,
      error: {
        ruleId: "cn-badge",
        message: `Tailwind does not know the class ${JSON.stringify(className)}.`,
      },
    })
  })
})

async function compile(
  rules: StyleRules,
  tokens: CompileInput["tokens"] = {}
): Promise<string> {
  const result = await compileCss({ tokens, rules })
  if (!result.ok) throw new Error(result.error.message)
  return result.value
}
