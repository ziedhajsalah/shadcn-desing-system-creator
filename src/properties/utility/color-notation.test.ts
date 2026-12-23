import { describe, expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { FIXED_COLORS } from "@/properties/color"
import type { ColorValue } from "@/properties/color"
import { PROPERTIES } from "@/properties/property-groups"
import { compileCss } from "@/preview/compiler/compile-css"
import { findDeclarations } from "@/preview/compiler/test-css"
import { colorNotation } from "./color-notation"

const primary = (opacity: number): ColorValue => ({ color: "primary", opacity })

/** The text in a class, what it means, and how a control writes that. */
const SPELLINGS: ReadonlyArray<readonly [string, ColorValue, string]> = [
  ["primary", primary(100), "primary"],
  ["primary/100", primary(100), "primary"],
  ["primary/80", primary(80), "primary/80"],
  ["primary/[80%]", primary(80), "primary/80"],
  ["primary/[0.8]", primary(80), "primary/80"],
  ["primary/[.8]", primary(80), "primary/80"],
  ["primary/[1]", primary(100), "primary"],
  ["primary/2.5", primary(2.5), "primary/2.5"],
  ["primary/[33.3%]", primary(33.3), "primary/[33.3%]"],
  // Still this colour, for the next change of the opacity.
  ["primary/0", primary(0), "primary/0"],
  ["black/10", { color: "black", opacity: 10 }, "black/10"],
  ["transparent", { color: "transparent" }, "transparent"],
]

describe("colorNotation", () => {
  it.each(SPELLINGS)("reads %s as %o, written %s", (text, value, written) => {
    expect(colorNotation.read(text)).toEqual(value)
    expect(colorNotation.write(value)).toBe(written)
  })

  it("reads 0.29 as 29 percent, though 0.29 * 100 is a little less", () => {
    expect(colorNotation.read("primary/[0.29]")).toEqual(primary(29))
  })

  it("writes what Tailwind takes for the same colour", async () => {
    const result = await compile(
      SPELLINGS.flatMap(([text, , written]) => [`bg-${text}`, `bg-${written}`])
    )
    const css = result.ok ? result.value.css : ""

    for (const [text, , written] of SPELLINGS) {
      const declarations = findDeclarations(css, `bg-${text}`)
      expect(declarations, text).not.toEqual([])
      expect(findDeclarations(css, `bg-${written}`), text).toEqual(declarations)
    }
  })

  it.each([
    "",
    "current",
    "inherit",
    "red-500",
    "unknown/50",
    "primary/",
    "primary/(--x)",
    "primary/[var(--x)]",
    "primary/33.3",
    "primary/101",
    "primary/[1.5]",
    "primary/[-0.5]",
    "transparent/50",
    "[#fff]",
    "(--primary)",
    "[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
  ])("leaves %j to people", (text) => {
    expect(colorNotation.read(text)).toBeNull()
  })

  it("has only colours that Tailwind knows, for every property", async () => {
    const properties = PROPERTIES.filter(({ kind }) => kind === "color")
    const colors = [...COLOR_TOKEN_IDS, ...FIXED_COLORS, "transparent"]
    expect(properties).toHaveLength(4)

    for (const color of colors) {
      expect(colorNotation.read(color), color).not.toBeNull()
    }
    expect(
      await compile(
        ["bg", "text", "border", "ring"].flatMap((utility) =>
          colors.map((color) => `${utility}-${color}`)
        )
      )
    ).toMatchObject({ ok: true })
  })
})

function compile(classes: ReadonlyArray<string>) {
  const rules = { "cn-button": classes.join(" ") }
  return compileCss({ tokens: {}, rules })
}
