import { readFile } from "node:fs/promises"
import { expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { startingFonts } from "./starting-fonts"

it("the page loads the fonts that the styles start with, and no others", async () => {
  const [app, pictures] = await Promise.all(
    ["src/styles.css", "src/home/style-fonts.css"].map(readFontImports)
  )
  const needed = new Set(
    currentCatalog.styles.flatMap((style) =>
      startingFonts(style, currentCatalog).map(({ packageName }) => packageName)
    )
  )

  expect(needed.size).toBeGreaterThan(0)
  expect([...(app ?? []), ...(pictures ?? [])].sort()).toEqual(
    [...needed].sort()
  )
})

async function readFontImports(path: string): Promise<Array<string>> {
  const css = await readFile(path, "utf8")
  return [...css.matchAll(/@import "(@fontsource[^"]+)";/g)].map(
    ([, name = ""]) => name
  )
}
