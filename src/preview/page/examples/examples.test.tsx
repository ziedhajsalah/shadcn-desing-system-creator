import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { catalogs } from "@/catalog"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { iconSets } from "@/catalog/icons"
import { DashboardPage } from "./dashboard/dashboard-page"
import { SettingsPage } from "./settings/settings-page"
import { SignInPage } from "./sign-in/sign-in-page"

describe.each(catalogs)("the example pages with $version", (catalog) => {
  const { version, components } = catalog
  const html = [DashboardPage, SettingsPage, SignInPage]
    .map((Page) =>
      renderToStaticMarkup(
        <CatalogComponents version={version} rules={{}} icons={iconSets.lucide}>
          <Page />
        </CatalogComponents>
      )
    )
    .join("")

  it.each(components.map(({ id }) => id))("use the component %s", (id) => {
    // Such as "select-trigger", because its other parts are in a popup.
    expect(html).toMatch(new RegExp(`data-slot="${id}(-[a-z]+)?"`))
  })

  it("keep password managers away from every text field", () => {
    const fields = html.match(/<input[^>]*data-slot="input"[^>]*>/g) ?? []

    expect(fields.length).toBeGreaterThan(0)
    for (const field of fields) {
      expect(field).toMatch(/autoComplete="(off|one-time-code)"/i)
      expect(field).toContain("data-1p-ignore")
    }
  })
})
