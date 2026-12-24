import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { catalogs, currentCatalog, getCatalog } from "@/catalog"
import { Badge } from "@/catalog/components/badge"
import { Button } from "@/catalog/components/button"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { Checkbox } from "@/catalog/components/checkbox"
import { Tabs, TabsList } from "@/catalog/components/tabs"
import { iconSets } from "@/catalog/icons"
import { getLicense } from "@/catalog/license.server"
import { getComponentSources } from "@/catalog/sources.server"
import type { FontTokenId, StateId } from "@/domain/catalog"
import { readFontChoice } from "@/domain/font-choice"

describe("getCatalog", () => {
  it("finds a catalog by its version", () => {
    for (const catalog of catalogs) {
      expect(getCatalog(catalog.version)).toBe(catalog)
    }
    expect(getCatalog("1999-01")).toBeUndefined()
  })

  it("has every version once, the newest first", () => {
    const versions = catalogs.map(({ version }) => version)
    expect(versions).toEqual([...new Set(versions)].sort().reverse())
    expect(currentCatalog.version).toBe(versions[0])
  })

  it("has every version that there is a folder for", () => {
    const folders = Object.keys(import.meta.glob("./*/catalog.ts"))
    expect(folders).toHaveLength(catalogs.length)
  })
})

it("has no files of a version that does not exist", () => {
  expect(getComponentSources("1999-01")).toBeUndefined()
  expect(() => getLicense("1999-01")).toThrow("1999-01")
})

describe.each(catalogs)("catalog $version", (catalog) => {
  const { version, components, styles, fonts } = catalog
  const parts = components.flatMap((component) => component.parts)

  it("has the source of every component, and the licence", () => {
    const sources = getComponentSources(version)
    expect([...(sources?.keys() ?? [])].sort()).toEqual(
      components.map(({ id }) => id).sort()
    )
    expect(sources?.get("button")).toContain(`"cn-button group/button `)
    expect(getLicense(version)).toContain("MIT License")
  })

  it.each(styles)("has one rule for each part in $label", ({ rules }) => {
    expect(Object.keys(rules)).toEqual(parts.map(({ ruleId }) => ruleId))
  })

  it.each(components)(
    "gives each part of $label its own label",
    (component) => {
      const labels = component.parts.map(({ label }) => label)
      expect(new Set(labels).size).toBe(labels.length)
    }
  )

  it.each(components)(
    "offers every state $label has a look for",
    (component) => {
      const used = styles
        .flatMap(({ rules }) =>
          component.parts.map((part) => rules[part.ruleId])
        )
        .flatMap((classes) => classes?.split(" ") ?? [])
        .map(
          (name) => STATE_BY_VARIANT[name.replace(/^dark:/, "").split(":")[0]!]
        )
        .filter((state) => state !== undefined)

      expect(component.states[0]).toBe("default")
      expect(component.states).toEqual(expect.arrayContaining(used))
    }
  )

  it("tells its fonts apart by id, label and value", () => {
    expect(fonts.length).toBeGreaterThan(0)
    for (const key of ["id", "label", "value"] as const) {
      const values = new Set(fonts.map((font) => font[key]))
      expect(values.size, key).toBe(fonts.length)
    }
  })

  // Figma has Google's fonts, and the token files name a font by its label.
  it.each(fonts)("labels $label with Google's name", ({ label, google }) => {
    expect(label).toBe(google.importName.replaceAll("_", " "))
  })

  it.each(styles)("knows the fonts $label starts with", ({ tokens }) => {
    const read = (id: FontTokenId) => readFontChoice(tokens.shared[id], fonts)

    expect(read("font-sans").kind).toBe("catalog")
    expect(read("font-heading").kind).not.toBe("other")
  })

  // The editor calls the first one "System default", and offers it in no other
  // style.
  it.each(styles)(
    "knows if $label starts with system fonts for code",
    (style) => {
      const { shared } = style.tokens
      const choice = readFontChoice(shared["font-mono"], fonts)

      expect(choice.kind).toBe(style.id === "lyra" ? "catalog" : "other")
    }
  )

  it("knows the icons of each style, and the font of a project's text", () => {
    expect(
      styles.map(({ label, iconLibrary, projectTextFont }) =>
        [label, iconLibrary, projectTextFont].join(" ")
      )
    ).toEqual([
      "Nova lucide font-sans",
      "Vega lucide font-sans",
      "Maia hugeicons font-sans",
      "Lyra phosphor font-mono",
      "Mira hugeicons font-sans",
      "Luma lucide font-sans",
      "Sera lucide font-sans",
      "Rhea lucide font-sans",
    ])
  })

  it("labels parts by what they are", () => {
    expect(parts).toContainEqual({
      ruleId: "cn-button-size-default",
      label: "Size default",
      kind: "size",
    })
    expect(parts).toContainEqual({
      ruleId: "cn-tabs-list-variant-line",
      label: "List variant line",
      kind: "variant",
    })
    expect(parts).toContainEqual({
      ruleId: "cn-card",
      label: "Base",
      kind: "base",
    })
  })
})

describe.each(catalogs)("the components of $version", ({ version }) => {
  it.each<[string, ReactElement, Array<string>]>([
    [
      "Button",
      <Button size="sm" />,
      ["cn-button", "cn-button-variant-default", "cn-button-size-sm"],
    ],
    ["Badge", <Badge />, ["cn-badge", "cn-badge-variant-default"]],
    ["Checkbox", <Checkbox defaultChecked />, ["cn-checkbox", "lucide-check"]],
    [
      "Tabs",
      <Tabs>
        <TabsList variant="line" />
      </Tabs>,
      ["cn-tabs", "cn-tabs-list", "cn-tabs-list-variant-line"],
    ],
  ])("%s renders with its cn-* names", (_, element, names) => {
    const classes = [
      ...render(version, element).matchAll(/class="([^"]*)"/g),
    ].flatMap(([, value]) => value?.split(" "))
    expect(classes).toEqual(expect.arrayContaining(names))
  })
})

function render(version: string, element: ReactElement): string {
  return renderToStaticMarkup(
    <CatalogComponents version={version} rules={{}} icons={iconSets.lucide}>
      {element}
    </CatalogComponents>
  )
}

const STATE_BY_VARIANT: Readonly<Record<string, StateId | undefined>> = {
  hover: "hover",
  focus: "focus",
  "focus-visible": "focus",
  disabled: "disabled",
  "data-disabled": "disabled",
  "aria-invalid": "invalid",
  "aria-expanded": "open",
  "data-open": "open",
  "data-active": "selected",
  "data-checked": "selected",
}
