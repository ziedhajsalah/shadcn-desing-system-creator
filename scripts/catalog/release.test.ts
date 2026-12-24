import { readdir } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { twMerge } from "cn"
import { createStyleMap, transformStyle } from "shadcn/utils"
import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "../../src/catalog"
import { buildRelease } from "./build-release"
import { classifyClass, splitClasses } from "./class-names"
import {
  listCommittedReleases,
  readCommitted,
  readCommittedUpstream,
} from "./committed-release"
import { COMPONENT_IDS } from "./components"
import type { Release } from "./release"
import { parseStyleRules } from "./style-css"
import { applyEdits, findClassSlots } from "./typescript-source"
import { loadUpstream, readTailwindTheme } from "./upstream"

const releases = await Promise.all((await listCommittedReleases()).map(read))

describe.each(releases)("version $release.version", (committed) => {
  const { release, upstream, styles, everyClass } = committed
  const readSource = (id: string) =>
    readCommitted(`sources/${id}.tsx`, release.version)

  describe("the committed release", () => {
    it("is what the script makes from the committed upstream files", async () => {
      const { files } = buildRelease(
        release,
        upstream,
        await readTailwindTheme()
      )
      const folder = new URL(
        `../../src/catalog/${release.version}`,
        import.meta.url
      )
      const entries = await readdir(fileURLToPath(folder), {
        recursive: true,
        withFileTypes: true,
      })

      expect(entries.filter((entry) => entry.isFile())).toHaveLength(files.size)
      for (const [path, text] of files) {
        expect(await readCommitted(path, release.version), path).toBe(text)
      }
    })

    it.each(styles)(
      "reads the same rules as shadcn's own reader, for $label",
      ({ id, css, originalRules }) => {
        const withClasses = [...parseStyleRules(css, id)].filter(
          ([, classes]) => classes !== ""
        )
        expect(Object.fromEntries(withClasses)).toEqual(originalRules)
      }
    )
  })

  describe("buildRelease", () => {
    it.each([
      [
        "without a rule that the others have",
        [".cn-card-title {", ".cn-card-heading {"],
        "cn-card-title",
      ],
      [
        "with a rule that the others do not have",
        [
          ".cn-card-title {",
          ".cn-card-action { @apply p-4; } .cn-card-title {",
        ],
        "only some styles have cn-card-action",
      ],
    ] as const)("refuses a style %s", async (_, [old, text], message) => {
      const css = upstream.styles.get("vega") ?? ""
      const changed = css.replace(old, text)
      expect(changed).not.toBe(css)
      const withChange = {
        ...upstream,
        styles: new Map([...upstream.styles, ["vega", changed]]),
      }

      const tailwindTheme = await readTailwindTheme()

      expect(() => buildRelease(release, withChange, tailwindTheme)).toThrow(
        message
      )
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
    it.each(styles)(
      "ends up with the same classes as shadcn's, in $label",
      async ({ originalRules, ourRules }) => {
        const original = listElements(
          await transform(upstream.components.get(id) ?? "", originalRules)
        )
        const ours = listElements(
          await transform(await readSource(id), ourRules)
        )

        expect(original.length).toBeGreaterThan(0)
        for (const added of ["", ...everyClass]) {
          const merge = (classes: string) =>
            mergedClasses(`${classes} ${added}`)
          expect(ours.map(merge), added).toEqual(original.map(merge))
        }
      }
    )

    it("differs from shadcn's source in its class strings only", async () => {
      expect(withoutClasses(await readSource(id))).toBe(
        withoutClasses(upstream.components.get(id) ?? "")
      )
    })

    it("has no look left in its source", async () => {
      const classes = findClassSlots(`${id}.tsx`, await readSource(id))
        .flat()
        .flatMap(({ text }) => splitClasses(text))
      expect(classes.filter((name) => classifyClass(name) === "look")).toEqual(
        []
      )
    })
  })

  describe.each(styles)(
    "editing the tab bar's background in $label",
    ({ originalRules, ourRules }) => {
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
    }
  )
})

it("the newest version has shadcn's eight styles, in the order that people see", () => {
  expect(currentCatalog.styles.map(({ label }) => label)).toEqual([
    ...["Nova", "Vega", "Maia", "Lyra", "Mira", "Luma", "Sera", "Rhea"],
  ])
})

async function read(release: Release) {
  const upstream = await loadUpstream(
    (path) => readCommittedUpstream(path, release.version),
    release.styles
  )
  const styles = (getCatalog(release.version)?.styles ?? []).map(
    ({ id, label, rules }) => ({
      id,
      label,
      css: upstream.styles.get(id) ?? "",
      ourRules: rules,
      originalRules: createStyleMap(upstream.styles.get(id) ?? ""),
    })
  )
  const everyClass = new Set(
    [
      ...styles.flatMap(({ ourRules }) => Object.values(ourRules)),
      ...[...upstream.components.values()].flatMap(listElements),
    ].flatMap(splitClasses)
  )
  return { release, upstream, styles, everyClass }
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
