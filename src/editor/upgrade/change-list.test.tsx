import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import type { Catalog } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { setRule, setSharedToken } from "@/domain/edit-design"
import type { DesignChange } from "@/domain/edit-design"
import { testCatalog } from "@/domain/test-catalog"
import { upgradeDesign } from "@/domain/upgrade/upgrade-design"
import { ChangeList } from "./change-list"

/** What a person reads, with a line for each element. */
function readChanges(
  next: Partial<Catalog>,
  ...edits: ReadonlyArray<DesignChange>
): string {
  const to = { ...testCatalog, ...next, version: "test-2" }
  const design = edits.reduce(
    (old, edit) => edit(old),
    createDesign(testCatalog, "nova", "Shop")
  )
  const upgrade = upgradeDesign(design, testCatalog, to)
  if (!upgrade.ok) throw new Error(upgrade.error.message)
  return renderToStaticMarkup(
    <ChangeList upgrade={upgrade.value} from={testCatalog} to={to} />
  )
    .replace(/<\/?(span|strong)[^>]*>/g, "")
    .replace(/(<[^>]+>)+/g, "\n")
    .trim()
}

const NOTHING =
  "Nothing that you can see changes in this design. It only gets the newest files."

it("says so when nothing changes", () => {
  expect(readChanges({})).toBe(NOTHING)
})

it("says what stays, as the list on the left calls it", () => {
  expect(
    readChanges(
      {},
      setSharedToken("radius", "1rem"),
      setSharedToken("shadow-md", "0 1px 2px 0 oklch(0 0 0 / 10%)"),
      setRule("cn-card", "p-4"),
      setRule("cn-button", "flex")
    )
  ).toBe(
    `${NOTHING}\nYour own changes stay: Radius and spacing, Shadows, Button, Card.`
  )
})

it("names the icons if they are from another library", () => {
  const styles = testCatalog.styles.map((style) => ({
    ...style,
    iconLibrary: "hugeicons" as const,
  }))

  expect(readChanges({ styles }).split("\n")).toEqual([
    "Components",
    "Icons",
    "The install command still uses the icons of your project.",
    "−Removed: Lucide",
    "+Added: Hugeicons",
  ])
})

it("has only the name of a component that comes or goes", () => {
  const [button, card] = testCatalog.components
  const styles = testCatalog.styles.map((style) => {
    const { "cn-card": _, ...rules } = style.rules
    return { ...style, rules }
  })
  const components = [
    button!,
    { ...card!, id: "tabs", label: "Tabs", parts: [] },
  ]

  expect(
    readChanges({ styles, components }, setRule("cn-card", "p-4")).split("\n")
  ).toEqual([
    "Components",
    "Tabs",
    "New in this version.",
    "Card",
    "The new version does not have this. Your changes to it go too.",
  ])
})
