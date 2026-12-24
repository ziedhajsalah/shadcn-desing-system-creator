import { twMerge } from "cn"
import { createStyleMap } from "shadcn/utils"
import { describe, expect, it } from "vitest"
import { readCommittedUpstream } from "../../scripts/catalog/committed-release"
import { findClassSlots } from "../../scripts/catalog/typescript-source"
import { RELEASE } from "../../scripts/catalog/release"
import { loadUpstream } from "../../scripts/catalog/upstream"
import { currentCatalog } from "@/catalog"
import { getComponentSources } from "@/catalog/sources.server"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"
import { compileDesign } from "@/export/compile-design.server"
import { applyRules } from "@/export/shadcn.server"

const ids = currentCatalog.components.map(({ id }) => id)
const upstream = await loadUpstream(readCommittedUpstream, RELEASE.styles)
const unedited = createDesign(currentCatalog, "nova", "Test")
const compiled = await compile(unedited)

describe("a design without edits", () => {
  it("has a file for every component in the catalog", () => {
    expect([...compiled.keys()].sort()).toEqual([...ids].sort())
  })

  // The sources are compared with every possible later class added in
  // scripts/catalog/release.test.ts. This checks the step that users get.
  it.each(currentCatalog.styles)(
    "gives each component the same classes as shadcn's own in $label",
    async (style) => {
      const files = await compile(
        createDesign(currentCatalog, style.id, "Test")
      )
      const styleMap = createStyleMap(upstream.styles.get(style.id) ?? "")

      for (const id of ids) {
        const source = upstream.components.get(id) ?? ""
        const original = listClasses(await applyRules(source, styleMap))
        expect(original.length, id).toBeGreaterThan(0)
        expect(listClasses(files.get(id)), id).toEqual(original)
      }
    }
  )
})

describe("a design with edits", () => {
  it("puts the new classes of a Button size in place of the old ones", async () => {
    const edited = await compile({
      ...unedited,
      rules: { "cn-button-size-default": "h-11 gap-2 px-6" },
    })

    expect(compiled.get("button")).toContain(`default: "h-8 gap-1.5 px-2.5 `)
    expect(edited.get("button")).toContain(`default: "h-11 gap-2 px-6",`)
  })

  it.each(currentCatalog.components)(
    "puts every rule of $label in its file, exactly once",
    async ({ id, parts }) => {
      // A different property for each, so that merging keeps them all.
      const marks = new Map(
        parts.map(({ ruleId }, index) => [ruleId, `[--mark-${index}:1]`])
      )
      const edited = await compile({
        ...unedited,
        rules: Object.fromEntries(marks),
      })

      const found = listClasses(edited.get(id))
        .flat()
        .filter((name) => name.startsWith("[--mark-"))
      expect(found.sort()).toEqual([...marks.values()].sort())
    }
  )

  it("removes the classes of a rule that was emptied", async () => {
    const edited = await compile({
      ...unedited,
      rules: { "cn-card-title": "" },
    })
    expect(edited.get("card")).toContain(`cn("cn-font-heading", className)`)
  })
})

describe("the names left in the files", () => {
  // shadcn's CLI replaces these with classes that depend on the project, so
  // removing them here would lose styles. The install test checks the result.
  it("are only those that shadcn's CLI replaces during install", () => {
    const names = [...compiled].map(([id, source]) => [
      id,
      [...new Set(source.match(/\bcn-[\w-]+/g))].sort(),
    ])
    expect(Object.fromEntries(names)).toEqual({
      badge: [],
      button: [],
      card: ["cn-font-heading"],
      checkbox: [],
      dialog: ["cn-font-heading"],
      input: [],
      select: ["cn-menu-target", "cn-menu-translucent"],
      tabs: [],
    })
  })
})

describe("the theme and packages", () => {
  const sources = getComponentSources(currentCatalog.version) ?? new Map()

  it("has every theme variable, with the edits applied", async () => {
    const design: DesignSystem = {
      ...unedited,
      tokens: { ...unedited.tokens, shared: { radius: "1rem" } },
    }
    const { tokens } = await compileDesign(
      design,
      currentCatalog,
      sources,
      "changed"
    )
    const start = startingStyle(unedited, currentCatalog).tokens

    expect(tokens.shared).toEqual({ ...start.shared, radius: "1rem" })
    expect(tokens.light).toEqual(start.light)
    expect(tokens.dark).toEqual(start.dark)
  })

  it("lists the packages from our sources, not from the link", async () => {
    const design: DesignSystem = {
      ...unedited,
      rules: { "cn-button": `\nimport x from "from-the-link"\n` },
    }
    const { dependencies } = await compileDesign(
      design,
      currentCatalog,
      sources,
      "changed"
    )
    expect(dependencies).toEqual([
      "@base-ui/react",
      "class-variance-authority",
      "cn",
    ])
  })
})

async function compile(design: DesignSystem): Promise<Map<string, string>> {
  const sources = getComponentSources(design.catalogVersion) ?? new Map()
  const { components } = await compileDesign(
    design,
    currentCatalog,
    sources,
    "changed"
  )
  return new Map(components.map(({ id, source }) => [id, source]))
}

/**
 * The classes of each element after merging, which is what reaches the browser.
 * Their order has no effect there.
 */
function listClasses(source = ""): Array<Array<string>> {
  return findClassSlots("component.tsx", source).map((slot) =>
    twMerge(slot.map(({ text }) => text).join(" "))
      .split(/\s+/)
      .filter(Boolean)
      .sort()
  )
}
