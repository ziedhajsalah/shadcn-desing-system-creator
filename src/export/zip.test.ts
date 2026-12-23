import { strFromU8, unzipSync } from "fflate"
import ts from "typescript"
import { describe, expect, it } from "vitest"
import { edited, themed, unedited } from "../../install-test/designs"
import { madeWithControls } from "../../install-test/made-with-controls"
import { currentCatalog } from "@/catalog"
import { COMPONENT_PACKAGES } from "@/catalog/component-packages"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { fontImports, themeCss } from "@/domain/theme-css"
import type { FontSelection } from "@/domain/theme-fonts"
import { compileLink } from "@/export/compile-link.server"
import { zipExporter } from "@/export/zip.server"

const componentPaths = currentCatalog.components.map(
  ({ id }) => `components/ui/${id}.tsx`
)

describe("the zip", () => {
  it("has a file for each component, and the theme", async () => {
    const files = await openZip(unedited, "changed")

    expect([...files.keys()].sort()).toEqual(
      [...componentPaths, "theme.css"].sort()
    )
  })

  it.each([unedited, edited, madeWithControls])(
    "has nothing left to fill in: $name",
    async (design) => {
      const files = await openZip(design, "all")

      for (const [path, text] of files) {
        expect(text, path).not.toMatch(
          /\bcn-|IconPlaceholder|@\/(registry|app)\//
        )
      }
    }
  )

  it("has the classes of the design", async () => {
    const files = await openZip(edited, "changed")

    expect(files.get("components/ui/button.tsx")).toContain(
      `default: "h-11 gap-2 px-6"`
    )
  })

  it("only needs its own files, and the packages that people are told", async () => {
    const files = await openZip(edited, "changed")
    const imports = componentPaths.flatMap((path) =>
      ts
        .preProcessFile(files.get(path) ?? "")
        .importedFiles.map(({ fileName }) => fileName)
    )
    const own = imports.filter((path) => path.startsWith("@/"))
    const packages = imports
      .filter((path) => !path.startsWith("@/"))
      .map((path) => /^(@[^/]+\/)?[^/]+/.exec(path)?.[0])

    expect(own.length).toBeGreaterThan(0)
    expect(
      own.filter((path) => !componentPaths.includes(`${path.slice(2)}.tsx`))
    ).toEqual([])
    expect([...new Set(packages)].sort()).toEqual([
      ...COMPONENT_PACKAGES,
      "react",
    ])
  })

  // Next.js needs it. In other projects, it does nothing.
  it(`keeps "use client" at the top of the files that need it`, async () => {
    const files = await openZip(unedited, "changed")
    const withIt = componentPaths.filter((path) =>
      files.get(path)?.startsWith(`"use client"\n`)
    )

    expect(withIt).toEqual(
      ["select", "dialog", "tabs", "checkbox"].map(
        (id) => `components/ui/${id}.tsx`
      )
    )
  })

  it.each(["changed", "all"] as const)(
    "has the CSS that the editor gives, with fonts: %s",
    async (selection) => {
      const files = await openZip(themed, selection)
      const { css, fonts } = themeCss(themed, currentCatalog, selection)

      expect(files.get("theme.css")).toBe(css)
      expect(files.get("fonts.css")?.split("*/\n")).toEqual([
        expect.stringContaining("at the very top"),
        fontImports(fonts),
      ])
    }
  )

  it("has the starting font only when asked for it", async () => {
    const [changed, all] = [
      await openZip(unedited, "changed"),
      await openZip(unedited, "all"),
    ]

    expect(changed.get("fonts.css")).toBeUndefined()
    expect(changed.get("theme.css")).not.toContain("--font-")
    expect(all.get("fonts.css")).toContain(
      `@import "@fontsource-variable/geist";`
    )
    expect(all.get("theme.css")).toContain("--font-sans: 'Geist Variable'")
  })
})

/** The text of each file in the zip of a design, by its path. */
async function openZip(
  design: DesignSystem,
  fonts: FontSelection
): Promise<ReadonlyMap<string, string>> {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  const compiled = await compileLink(packed.value.payload, fonts)
  if (!compiled.ok) throw new Error(compiled.error.message)
  const files = unzipSync(await zipExporter.export(compiled.value))
  return new Map(
    Object.entries(files).map(([path, bytes]) => [path, strFromU8(bytes)])
  )
}
