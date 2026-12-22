import { readFile } from "node:fs/promises"
import { expect, it } from "vitest"
import type { Catalog } from "@/domain/catalog"

/** Old versions too, because saved designs can still use their fonts. */
const catalogs = Object.values(
  import.meta.glob<{ catalog: Catalog }>("../../catalog/*/catalog.ts", {
    eager: true,
  })
).map(({ catalog }) => catalog)

it("fonts.css loads every font of the catalogs, and no others", async () => {
  const css = await readFile("src/preview/page/fonts.css", "utf8")
  const loaded = [...css.matchAll(/@import "([^"]+)";/g)].map(
    ([, name]) => name
  )
  const offered = new Set(
    catalogs.flatMap(({ fonts }) => fonts.map((font) => font.packageName))
  )

  expect(offered.size).toBeGreaterThan(0)
  expect(loaded.sort()).toEqual([...offered].sort())
})
