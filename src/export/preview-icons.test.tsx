import type { ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { catalogs, currentCatalog } from "@/catalog"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { iconSets } from "@/catalog/icons"
import { getComponentSources } from "@/catalog/sources.server"
import { ICON_LIBRARY_IDS } from "@/domain/catalog"
import type { IconLibraryId } from "@/domain/catalog"
import pageIcons from "@/preview/page/icons.tsx?raw"
import { finishComponent } from "./shadcn.server"
import { runFile } from "./test-install.server"
import type { ComponentFile } from "./test-install.server"

/*
 * The preview looks up an icon while it runs. An install writes the one of the
 * project's library into the file, with what that library needs. Every icon has to
 * be the same either way. This also fails when `src/catalog/icons` lacks one.
 */

const IN_SOURCES = "@/app/(create)/components/icon-placeholder"
const IN_PREVIEW = "@/catalog/live-icons"

const files = [
  ...catalogs.flatMap(({ version }) => [
    ...(getComponentSources(version) ?? new Map<string, string>()).values(),
  ]),
  pageIcons,
]
/** Each icon of shadcn's components and of our own pages, as its file has it. */
const icons = [
  ...new Set(
    files.flatMap((file) => file.match(/<IconPlaceholder\s[^>]*\/>/g) ?? [])
  ),
].map((icon) => ({
  icon,
  name: ICON_LIBRARY_IDS.map((id) => nameIn(icon, id)).join(", "),
}))

describe.each(ICON_LIBRARY_IDS)("the icon for %s", (library) => {
  it.each(icons)(
    "is the same in the preview as after an install: $name",
    async ({ icon }) => {
      const installed = await runFile(
        await finishComponent(fileWith(icon, IN_SOURCES), library)
      )
      const inPreview = await runFile(fileWith(icon, IN_PREVIEW))

      const html = render(installed)
      expect(html).toMatch(/^<svg .+><(path|rect|circle) /)
      expect(render(inPreview, library)).toBe(html)
    }
  )
})

it("no two libraries have the same icons", async () => {
  for (const { icon, name } of icons) {
    const file = await runFile(fileWith(icon, IN_PREVIEW))
    const drawn = ICON_LIBRARY_IDS.map((library) => render(file, library))

    expect(new Set(drawn).size, name).toBe(ICON_LIBRARY_IDS.length)
  }
})

function nameIn(icon: string, library: IconLibraryId): string | undefined {
  return new RegExp(`${library}="(\\w+)"`).exec(icon)?.[1]
}

function fileWith(icon: string, placeholder: string): string {
  return `import { IconPlaceholder } from "${placeholder}"

export function Icon(props: object) {
  return ${icon}
}
`
}

function render({ Icon }: ComponentFile, library?: IconLibraryId): string {
  const Component = Icon as ComponentType<{ "data-icon": string }>
  return renderToStaticMarkup(
    <CatalogComponents
      version={currentCatalog.version}
      rules={{}}
      icons={library && iconSets[library]}
    >
      <Component data-icon="inline-start" />
    </CatalogComponents>
  )
}
