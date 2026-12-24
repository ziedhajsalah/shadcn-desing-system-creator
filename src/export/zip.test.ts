import { readFileSync } from "node:fs"
import { strFromU8, strToU8, unzipSync } from "fflate"
import ts from "typescript"
import { describe, expect, it } from "vitest"
import {
  conflicting,
  edited,
  overlapping,
  themed,
  unedited,
} from "../../install-test/designs"
import { madeWithControls } from "../../install-test/made-with-controls"
import { catalogs, currentCatalog, getCatalog } from "@/catalog"
import { componentPackages } from "@/catalog/component-packages"
import { createDesign } from "@/domain/create-design"
import { DESIGN_FILE_NAME, readDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { figmaTokens } from "@/domain/figma-tokens"
import { packDesign } from "@/domain/link/pack-design"
import { fontImports, themeCss } from "@/domain/theme-css"
import type { FontSelection } from "@/domain/theme-fonts"
import { compileLink } from "@/export/compile-link.server"
import { zipExporter } from "@/export/zip.server"

const componentPaths = currentCatalog.components.map(
  ({ id }) => `components/ui/${id}.tsx`
)

describe("the zip", () => {
  it("has a file for each component, the theme, and the design in other forms", async () => {
    const files = await openZip(unedited, "changed")

    expect([...files.keys()].sort()).toEqual(
      [
        ...componentPaths,
        "theme.css",
        "README.md",
        "design-system.json",
        "tokens/Light.tokens.json",
        "tokens/Dark.tokens.json",
        "LICENSE-shadcn-ui.md",
      ].sort()
    )
  })

  it.each([unedited, edited, madeWithControls("nova")])(
    "has nothing left to fill in: $name",
    async (design) => {
      const files = await openZip(design, "all")

      for (const path of [...componentPaths, "fonts.css", "theme.css"]) {
        expect(files.get(path), path).not.toMatch(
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

  it.each(
    catalogs.flatMap((catalog) =>
      catalog.styles.map(({ id, iconLibrary }) => ({
        catalog,
        version: catalog.version,
        id,
        iconLibrary,
      }))
    )
  )(
    "only needs its own files, and the packages that people are told: $id in $version",
    async ({ catalog, id, iconLibrary }) => {
      const design = createDesign(catalog, id, "Shop")
      const files = await openZip(design, "changed")
      const imports = [...files]
        .filter(([path]) => path.endsWith(".tsx"))
        .flatMap(([, source]) => ts.preProcessFile(source).importedFiles)
        .map(({ fileName }) => fileName)
      const own = imports.filter((path) => path.startsWith("@/"))
      const packages = imports
        .filter((path) => !path.startsWith("@/"))
        .map((path) => /^(@[^/]+\/)?[^/]+/.exec(path)?.[0])

      expect(own.length).toBeGreaterThan(0)
      expect(own.filter((path) => !files.has(`${path.slice(2)}.tsx`))).toEqual(
        []
      )
      expect([...new Set(packages)].sort()).toEqual(
        [...componentPackages(iconLibrary), "react"].sort()
      )
    }
  )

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

describe("the zip also has", () => {
  it.each([
    unedited,
    edited,
    overlapping,
    conflicting,
    themed,
    madeWithControls("nova"),
  ])("the design, to open it again: $name", async (design) => {
    const files = await openZip(design, "changed")
    const file = files.get(DESIGN_FILE_NAME) ?? ""

    expect(readDesignFile(strToU8(file), getCatalog)).toEqual({
      ok: true,
      value: design,
    })
  })

  it("the files for Figma that the editor gives", async () => {
    const files = await openZip(themed, "changed")

    for (const { name, content } of figmaTokens(themed, currentCatalog).files) {
      expect(files.get(`tokens/${name}`)).toBe(content)
    }
  })

  it("shadcn's licence, letter by letter", async () => {
    const files = await openZip(unedited, "changed")

    expect(files.get("LICENSE-shadcn-ui.md")).toBe(
      readFileSync(`src/catalog/${currentCatalog.version}/LICENSE.md`, "utf8")
    )
  })

  it.each([
    [unedited, "changed"],
    [unedited, "all"],
    [themed, "changed"],
  ] as const)(
    "a guide that names every file, and no other: %#",
    async (design, selection) => {
      const files = await openZip(design, selection)
      const guide = files.get("README.md") ?? ""
      const tops = [...files.keys()]
        .filter((path) => path !== "README.md")
        .map((path) =>
          path.startsWith("components/") ? "components/ui" : path
        )
        .map((path) => (path.startsWith("tokens/") ? "tokens" : path))
      const named = [...guide.matchAll(/`([\w-]+\.(?:css|json|md))`/g)]

      for (const top of tops) expect(guide).toContain(`\`${top}\``)
      for (const [, name = ""] of named) expect(tops).toContain(name)
    }
  )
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
