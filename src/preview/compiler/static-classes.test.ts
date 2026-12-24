import { fileURLToPath } from "node:url"
// Part of @tailwindcss/vite, which finds the classes of a project with it.
import { Scanner } from "@tailwindcss/oxide"
import { expect, it } from "vitest"
import { loadKnownClasses } from "./known-classes"
import { staticClasses } from "./static-classes"

// Without its CSS, a class would do nothing in the preview, and nobody would be
// told.
it("has every class that Tailwind finds in the same files", async () => {
  const folder = fileURLToPath(new URL("../..", import.meta.url))
  const found = ["catalog/*/preview/*.tsx", "preview/page/**/*.tsx"].flatMap(
    (pattern) =>
      new Scanner({
        sources: [{ base: folder, pattern, negated: false }],
      }).scan()
  )
  const isKnown = await loadKnownClasses()
  // It reads the HTML element <table> and the prop `container` as classes too.
  const classNames = found.filter(
    (name) => !["table", "container"].includes(name) && isKnown(name)
  )

  expect(classNames.length).toBeGreaterThan(200)
  expect(classNames.filter((name) => !staticClasses.has(name))).toEqual([])
})
