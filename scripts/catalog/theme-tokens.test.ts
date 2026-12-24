import { readFile } from "node:fs/promises"
import postcss from "postcss"
import { describe, expect, it } from "vitest"
import { SAME_AS_BODY } from "../../src/domain/font-choice"
import { readCommittedUpstream } from "./committed-release"
import { RELEASE } from "./release"
import { readStyleTheme } from "./theme-tokens"
import { loadUpstream, readTailwindTheme } from "./upstream"

const sources = {
  ...(await loadUpstream(readCommittedUpstream, RELEASE.styles)),
  tailwindTheme: await readTailwindTheme(),
}

/** The CSS file that `shadcn init` makes for a new project of each style. */
const newProjects = await Promise.all(
  RELEASE.styles.map(async (id) => ({
    id,
    css: await readFile(`install-test/new-projects/${id}.css`, "utf8"),
  }))
)

describe("readStyleTheme", () => {
  it.each(newProjects)(
    "gives the theme that a new project of $id has",
    ({ id, css }) => {
      const { tokens, projectTextFont } = readStyleTheme(id, sources)
      const { shared } = tokens
      const theme = readVariables(css, "inline")

      expect({ ...tokens.light, radius: shared.radius }).toEqual(
        readVariables(css, ":root")
      )
      expect(tokens.dark).toEqual(readVariables(css, ".dark"))

      expect(css).toMatch(
        new RegExp(`html \\{\\s*@apply ${projectTextFont};\\s*\\}`)
      )
      expect(theme[projectTextFont]).toBe(shared["font-sans"])
      // A project without its own font for code has Tailwind's.
      expect(shared["font-mono"]).toEqual(
        theme["font-mono"] ?? expect.stringMatching(/^ui-monospace/)
      )
      expect(theme["font-heading"]).toBe(
        shared["font-heading"] === SAME_AS_BODY
          ? `var(--${projectTextFont})`
          : shared["font-heading"]
      )
      // Any other font is Tailwind's own one, in the project and in the catalog.
      const names = Object.keys(theme).filter((name) => /^font-/.test(name))
      expect(names.sort()).toEqual(["font-heading", projectTextFont])
    }
  )

  it("has the CSS file of the install test's project among them", async () => {
    const nova = newProjects.find(({ id }) => id === "nova")

    expect(nova?.css).toBe(
      await readFile("install-test/project/src/index.css", "utf8")
    )
  })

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
  })

  it.each([
    ["another radius", `radius: "default"`, `radius: "large"`, "radius: large"],
    [
      "another menu colour",
      `menuColor: "default"`,
      `menuColor: "inverted"`,
      "menuColor: inverted",
    ],
    [
      "a bold menu accent",
      `menuAccent: "subtle"`,
      `menuAccent: "bold"`,
      "menuAccent: bold",
    ],
    [
      "charts of another theme",
      `chartColor: "neutral"`,
      `chartColor: "blue"`,
      "chartColor: blue",
    ],
    ["another direction", `rtl: false`, `rtl: true`, "rtl: true"],
    [
      "an unknown icon library",
      `iconLibrary: "lucide"`,
      `iconLibrary: "tabler"`,
      "the unknown icon library tabler",
    ],
    [
      "an unknown font",
      `font: "geist"`,
      `font: "papyrus"`,
      "no font called papyrus",
    ],
    [
      "a serif font for text",
      `font: "geist"`,
      `font: "lora"`,
      "nova has a serif font for text",
    ],
  ])("refuses a preset with %s", (_, setting, changed, message) => {
    // The first preset of the file is Nova's.
    const presets = sources.presets.replace(setting, changed)
    expect(presets).not.toBe(sources.presets)

    expect(() => readStyleTheme("nova", { ...sources, presets })).toThrow(
      message
    )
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
