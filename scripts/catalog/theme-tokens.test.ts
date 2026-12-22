import { readFile } from "node:fs/promises"
import postcss from "postcss"
import { describe, expect, it } from "vitest"
import { readCommittedUpstream } from "./committed-release"
import { readStyleTheme } from "./theme-tokens"
import { loadUpstream, readTailwindTheme } from "./upstream"

const sources = {
  ...(await loadUpstream(readCommittedUpstream)),
  tailwindTheme: await readTailwindTheme(),
}

describe("readStyleTheme", () => {
  it("gives the theme that shadcn's CLI wrote into this app", async () => {
    const css = await readFile("src/styles.css", "utf8")
    const { label, tokens } = readStyleTheme("nova", sources)

    expect(label).toBe("Nova")
    expect({ ...tokens.light, radius: tokens.shared.radius }).toEqual(
      readVariables(css, ":root")
    )
    expect(tokens.dark).toEqual(readVariables(css, ".dark"))
    expect(readVariables(css, "inline")).toMatchObject({
      "font-heading": tokens.shared["font-heading"],
      "font-sans": tokens.shared["font-sans"].replaceAll("'", `"`),
    })
  })

  it("takes the rest from Tailwind", () => {
    const { shared } = readStyleTheme("nova", {
      ...sources,
      tailwindTheme: `@theme default {
        --spacing: 1px; --font-mono: a,\n  b; --other: 0;
        --shadow-sm: s; --shadow-md: m; --shadow-lg: l; --shadow-xl: x;
      }`,
    }).tokens
    expect(shared).toMatchObject({ spacing: "1px", "font-mono": "a, b" })
  })

  it("refuses a theme it would not copy completely", () => {
    const read = (changes: Partial<typeof sources>) => () =>
      readStyleTheme("nova", { ...sources, ...changes })

    expect(
      read({ themes: sources.themes.replace("ring:", `glow: "red", ring:`) })
    ).toThrow("Unknown theme variables: glow")
    expect(
      read({ themes: sources.themes.replace("ring:", "radius:") })
    ).toThrow("No theme variable --ring")
    expect(read({ tailwindTheme: "" })).toThrow("No theme variable --spacing")
    expect(
      read({ presets: sources.presets.replace(`"inherit"`, `"inter"`) })
    ).toThrow("nova mixes themes, fonts or radii")
  })
})

/** The variables set in the first block with this selector or parameter. */
function readVariables(css: string, name: string): Record<string, string> {
  const block = postcss
    .parse(css)
    .nodes.find(
      (node) =>
        (node.type === "rule" && node.selector === name) ||
        (node.type === "atrule" && node.params === name)
    )
  const variables: Record<string, string> = {}
  if (block?.type === "rule" || block?.type === "atrule") {
    block.each((node) => {
      if (node.type === "decl") variables[node.prop.slice(2)] = node.value
    })
  }
  return variables
}
