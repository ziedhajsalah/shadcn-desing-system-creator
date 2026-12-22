import { readdir } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { twMerge } from "cn"
import { createStyleMap, transformStyle } from "shadcn/utils"
import { describe, expect, it } from "vitest"
import { catalog } from "../../src/catalog/2026-12/catalog"
import { buildRelease } from "./build-release"
import { classifyClass, splitClasses } from "./class-names"
import { readCommitted, readCommittedUpstream } from "./committed-release"
import { COMPONENT_IDS } from "./components"
import { RELEASE } from "./release"
import { parseStyleRules } from "./style-css"
import { applyEdits, findClassSlots } from "./typescript-source"
import { loadUpstream, readTailwindTheme } from "./upstream"

const upstream = await loadUpstream(readCommittedUpstream)
const originalRules = createStyleMap(upstream.style)
const ourRules = catalog.styles[0]?.rules ?? {}
const everyClass = new Set(
  [
    ...Object.values(ourRules),
    ...[...upstream.components.values()].flatMap(listElements),
  ].flatMap(splitClasses)
)

describe("the committed release", () => {
  it("is what the script makes from the committed upstream files", async () => {
    const { files } = await buildRelease(
      RELEASE,
      upstream,
      await readTailwindTheme()
    )
    const folder = new URL(
      `../../src/catalog/${RELEASE.version}`,
      import.meta.url
    )
    const entries = await readdir(fileURLToPath(folder), {
      recursive: true,
      withFileTypes: true,
    })

    expect(entries.filter((entry) => entry.isFile())).toHaveLength(files.size)
    for (const [path, text] of files) {
      expect(await readCommitted(path), path).toBe(text)
    }
  })

  it("reads the same rules as shadcn's own reader", () => {
    const withClasses = [...parseStyleRules(upstream.style, "nova")].filter(
      ([, classes]) => classes !== ""
    )
    expect(Object.fromEntries(withClasses)).toEqual(originalRules)
  })
})

/**
 * With no edits, our files must give the same components as shadcn's.
 *
 * What is compared is the set of classes an element has after `cn()` merged all
 * its strings, which is what reaches the browser. Order is ignored, because it
 * has no effect there: the stylesheet decides which of two rules wins, not the
 * `class` attribute.
 *
 * Only a further merge could still depend on the order, when a `cva()` option
 * or the user's `className` follows. A later class removes earlier ones on its
 * own, whatever comes with it. So comparing again with every known class added,
 * one at a time, covers all combinations.
 */
describe.each(COMPONENT_IDS)("%s without edits", (id) => {
  it("ends up with the same classes as shadcn's", async () => {
    const original = listElements(
      await transform(upstream.components.get(id) ?? "", originalRules)
    )
    const ours = listElements(await transform(await readSource(id), ourRules))

    expect(original.length).toBeGreaterThan(0)
    for (const added of ["", ...everyClass]) {
      const merge = (classes: string) => mergedClasses(`${classes} ${added}`)
      expect(ours.map(merge), added).toEqual(original.map(merge))
    }
  })

  it("differs from shadcn's source in its class strings only", async () => {
    expect(withoutClasses(await readSource(id))).toBe(
      withoutClasses(upstream.components.get(id) ?? "")
    )
  })

  it("has no look left in its source", async () => {
    const classes = findClassSlots(`${id}.tsx`, await readSource(id))
      .flat()
      .flatMap(({ text }) => splitClasses(text))
    expect(classes.filter((name) => classifyClass(name) === "look")).toEqual([])
  })
})

describe("editing the tab bar's background", () => {
  const edit = { "cn-tabs-list-variant-default": "bg-primary/10" }

  it("shows up in the result", async () => {
    const result = await transform(await readSource("tabs"), {
      ...ourRules,
      ...edit,
    })
    expect(result).toContain(`default: "bg-primary/10"`)
    expect(result).not.toContain("bg-muted")
  })

  it("was silently cancelled by shadcn's own source", async () => {
    const result = await transform(upstream.components.get("tabs") ?? "", {
      ...originalRules,
      ...edit,
    })
    expect(result).toContain(`default: "bg-muted"`)
    expect(result).not.toContain("bg-primary/10")
  })
})

function readSource(id: string) {
  return readCommitted(`sources/${id}.tsx`)
}

function transform(source: string, styleMap: Record<string, string>) {
  return transformStyle(source, { styleMap })
}

/** All classes set on each element, and in the base and options of `cva()`. */
function listElements(source: string): Array<string> {
  return findClassSlots("component.tsx", source).map((slot) =>
    slot.map(({ text }) => text).join(" ")
  )
}

function mergedClasses(classes: string): Array<string> {
  return splitClasses(twMerge(classes)).sort()
}

function withoutClasses(source: string): string {
  return applyEdits(
    source,
    findClassSlots("component.tsx", source).flatMap(([first, ...rest]) => [
      ...(first ? [{ ...first, text: "" }] : []),
      ...rest.map(({ start, nextStart }) => ({
        start,
        end: nextStart,
        text: "",
      })),
    ])
  )
}
