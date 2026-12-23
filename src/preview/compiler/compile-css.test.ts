import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { formatShadow } from "@/domain/shadow/format-shadow"
import type { Shadow } from "@/domain/shadow/shadow"
import type { StyleRules } from "@/preview/preview-compiler"
import { compileCss } from "./compile-css"
import type { CompileInput } from "./compile-input"
import { findPlace } from "./test-css"

describe("compileCss", () => {
  it.each(currentCatalog.styles)(
    "compiles every class of $label",
    async ({ rules }) => {
      const css = await compile(rules)
      const classNames = Object.values(rules).flatMap((classes) =>
        classes.split(" ").filter((name) => name !== "")
      )

      expect(classNames.length).toBeGreaterThan(200)
      for (const className of classNames) {
        expect(findPlace(css, className), className).toBeGreaterThan(-1)
      }
    }
  )

  it("answers with the rules that the CSS is for", async () => {
    const rules = { "cn-button": "h-[41px]" }

    expect(await compileCss({ tokens: {}, rules })).toMatchObject({
      ok: true,
      value: { rules },
    })
  })

  // In one stylesheet, with one order: as in the project after an install.
  it("has the components' own classes and those of the pages", async () => {
    const css = await compile({ "cn-button": "justify-start" })
    const position = (className: string) => findPlace(css, className)

    expect(css).toContain(
      "@layer properties, theme, base, components, utilities;"
    )
    // Button has justify-center, and justify-between is in the settings.
    expect(position("justify-between")).toBeGreaterThan(0)
    expect(position("justify-center")).toBeGreaterThan(
      position("justify-between")
    )
    expect(position("justify-start")).toBeGreaterThan(
      position("justify-center")
    )
  })

  // Tailwind remembers every class. A drag gives it many that are soon old.
  it("does not grow with every edit", async () => {
    const sizes: Array<number> = []
    for (let edit = 0; edit < 40; edit++) {
      const heights = Array.from({ length: 100 }, (_, at) => edit * 100 + at)
      const css = await compile({
        "cn-button": heights.map((height) => `h-[${height}.5px]`).join(" "),
      })
      expect(css).toContain(`height: ${edit * 100 + 50}.5px;`)
      sizes.push(css.length)
    }

    expect(Math.max(...sizes.slice(20))).toBeLessThan(
      Math.max(...sizes.slice(0, 20)) * 1.05
    )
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
    ["a class that asks the browser for a mixin", "--my-mixin", "--my-mixin"],
    ["the name of a rule", "cn-card", "cn-card"],
    [
      "an unknown class that a later one replaces",
      "text-huge text-sm",
      "text-huge",
    ],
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

  it.each(["h-8;", "h-[calc(1px]", "[color:red;}body{display:none]", "h-8/*"])(
    "refuses the class %s, which would break the CSS around it",
    async (className) => {
      const result = await compileCss({
        tokens: {},
        rules: { "cn-badge": className },
      })

      expect(result).toMatchObject({
        ok: false,
        error: {
          ruleId: "cn-badge",
          message: expect.stringContaining("is not a complete class"),
        },
      })
    }
  )

  // It would work in the preview, where elements keep these names.
  it("refuses a class that needs the name of a rule", async () => {
    const result = await compileCss({
      tokens: {},
      rules: { "cn-card": "[&_.cn-button]:h-8" },
    })

    expect(result).toEqual({
      ok: false,
      error: {
        ruleId: "cn-card",
        message:
          `"[&_.cn-button]:h-8" would not work after an install, which ` +
          `removes names such as "cn-button".`,
      },
    })
  })

  it("still works after a class that it refused", async () => {
    await compileCss({ tokens: {}, rules: { "cn-button": "h-huge" } })

    expect(await compile({ "cn-button": "h-[43px]" })).toContain(
      "height: 43px;"
    )
  })
})

async function compile(
  rules: StyleRules,
  tokens: CompileInput["tokens"] = {}
): Promise<string> {
  const result = await compileCss({ tokens, rules })
  if (!result.ok) throw new Error(result.error.message)
  return result.value.css
}
