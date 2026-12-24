import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { TEST_VERSION } from "@/catalog/test-version/version"
import type { Rules } from "@/catalog/merge-rules"
import { Badge, badgeVariants } from "./badge"
import { Button } from "./button"
import { CatalogComponents } from "./catalog-components"
import { Checkbox } from "./checkbox"

const RULES: Rules = {
  "cn-badge": "h-5",
  "cn-badge-variant-plain": "bg-muted",
}

const versions = import.meta.glob<object>("../*/preview/*.tsx", { eager: true })
const picked = import.meta.glob<object>("./*.ts", { eager: true })

// If this fails for a new version, a page of ours uses something that the version
// does not have. Decide what the page shows then.
it.each(Object.keys(versions))("%s has all that our pages can use", (path) => {
  const name = path.split("/").at(-1)?.replace(".tsx", "")
  const usable = Object.keys(picked[`./${name}.ts`] ?? {})

  expect(usable.length).toBeGreaterThan(0)
  expect(Object.keys(versions[path] ?? {})).toEqual(
    expect.arrayContaining(usable)
  )
})

describe("a component of the catalog", () => {
  it("is the one of the version around it", () => {
    expect(render(currentCatalog.version, <Badge>New</Badge>)).toMatch(
      /^<span [^>]*cn-badge [^>]*>New<\/span>$/
    )
    expect(render(TEST_VERSION, <Badge>New</Badge>)).toMatch(
      /^<strong [^>]*cn-badge [^>]*>New<\/strong>$/
    )
  })

  it("has the classes of the rules around it", () => {
    expect(render(TEST_VERSION, <Badge />)).toMatch(/class="h-5 /)
  })

  it("is the newest one if the test version has none of its own", () => {
    expect(render(TEST_VERSION, <Button>Save</Button>)).toBe(
      render(currentCatalog.version, <Button>Save</Button>)
    )
  })

  it("has a name for React's tools", () => {
    expect(Badge).toHaveProperty("displayName", "Badge")
  })

  it("does not work outside, or with a version that does not exist", () => {
    expect(() => renderToStaticMarkup(<Badge />)).toThrow("CatalogComponents")
    expect(() => render("1999-01", <Badge />)).toThrow("1999-01")
  })

  // A page without icons should not load all of them just to say so.
  it("only asks for icons if it has one", () => {
    expect(() =>
      render(currentCatalog.version, <Checkbox defaultChecked />)
    ).toThrow("needs `icons`")
  })
})

it("a function for classes is the one of the version around it", () => {
  const Link = () => (
    <a className={badgeVariants({ variant: "plain" as never })} />
  )

  expect(render(TEST_VERSION, <Link />)).toContain("bg-muted")
  expect(render(currentCatalog.version, <Link />)).not.toContain("bg-muted")
})

function render(version: string, element: ReactElement): string {
  return renderToStaticMarkup(
    <CatalogComponents version={version} rules={RULES}>
      {element}
    </CatalogComponents>
  )
}
