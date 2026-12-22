import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { COLOR_TOKEN_IDS, SHARED_TOKEN_IDS } from "@/domain/catalog"
import type { ThemeTokens } from "@/domain/catalog"
import { themeVariables } from "./theme-variables"

describe("themeVariables", () => {
  const tokens = novaTokens()

  it("puts shared and light values on :root, and dark values on .dark", () => {
    const { root, fonts, dark } = themeVariables(tokens)

    const shared = SHARED_TOKEN_IDS.filter((id) => !id.startsWith("shadow-"))
    expect([...root, ...fonts]).toHaveLength(
      shared.length + COLOR_TOKEN_IDS.length
    )
    expect(root).toContainEqual(["--radius", tokens.shared.radius])
    expect(root).toContainEqual(["--primary", tokens.light.primary])
    expect(dark).toHaveLength(COLOR_TOKEN_IDS.length)
    expect(dark).toContainEqual(["--primary", tokens.dark.primary])
  })

  it("keeps the fonts apart, because they have to load", () => {
    const { root, fonts } = themeVariables(tokens)

    expect(fonts).toEqual([
      ["--font-heading", tokens.shared["font-heading"]],
      ["--font-sans", tokens.shared["font-sans"]],
      ["--font-mono", tokens.shared["font-mono"]],
    ])
    expect(root.filter(([name]) => name.includes("font"))).toEqual([])
  })

  it("leaves out the shadows, which the compiler adds", () => {
    const names = themeVariables(tokens).root.map(([name]) => name)

    expect(names.filter((name) => name.includes("shadow"))).toEqual([])
  })
})

function novaTokens(): ThemeTokens {
  const nova = currentCatalog.styles.find(({ id }) => id === "nova")
  if (!nova) throw new Error("The catalog has no Nova style.")
  return nova.tokens
}
