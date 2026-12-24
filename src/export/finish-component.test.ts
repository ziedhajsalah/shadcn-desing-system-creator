import { describe, expect, it } from "vitest"
import {
  applyEdits,
  findClassSlots,
} from "../../scripts/catalog/typescript-source"
import { currentCatalog } from "@/catalog"
import { getComponentSources } from "@/catalog/sources.server"
import type { CatalogStyle } from "@/domain/catalog"
import { findClassProblem } from "@/domain/classes/find-class-problem"
import { applyRules, finishComponent } from "@/export/shadcn.server"

const sources = getComponentSources(currentCatalog.version) ?? new Map()

/** Safe classes, with every sign that means something in code. */
const UNUSUAL = [
  "[&_a[href$=pdf]]:p-1",
  "[&_a[href^='https:']]:underline",
  "content-['$=_(,)_cn(']",
  "before:content-['']",
  "[@media(width<=40rem)]:hidden",
  "[&>svg]:h-3!",
  "bg-[color-mix(in_oklch,var(--x),#fff_5%)]",
  "[--icon:IconPlaceholder]",
  "[--import:'@/registry/bases/base/ui/button']",
]

/** Safe too, but with the names that the CLI looks for. */
const WITH_NAMES = [
  ...["cn-menu-target", "cn-menu-translucent", "cn-font-heading"],
  ...["cn-rtl-flip", "cn-logical-sides", "cn-button", "cn-"],
  "data-[x=cn-font-heading]:h-8",
  "[--x:'cn-menu-translucent']",
  "[--x:1/cn-menu-target*2]",
  // Without the name, each of these has the start of a comment.
  "[width:calc(1px/cn-x*2)]",
  "[--x:/cn-font-heading*]",
]

const files = currentCatalog.styles.flatMap(({ label, rules, iconLibrary }) =>
  [...sources].map(([id, source]) => ({
    label,
    rules,
    iconLibrary,
    id,
    source,
  }))
)

describe.each(files)("the finished file of $id in $label", async (from) => {
  const { id, source, rules: start, iconLibrary } = from
  const finish = async (classes: ReadonlyArray<string>) =>
    finishComponent(
      await applyRules(source, addToEach(start, classes)),
      iconLibrary
    )
  const unedited = await finish([])

  it("has nothing left for the CLI to fill in", () => {
    expect(unedited).not.toMatch(/\bcn-|IconPlaceholder|@\/(registry|app)\//)
  })

  it("keeps unusual classes as they are", async () => {
    const file = await finish(UNUSUAL)
    const classNames = listClassNames(id, file)

    expect(classNames).toEqual(expect.arrayContaining(UNUSUAL))
    const known = new Set([
      ...listClassNames(id, unedited),
      ...listClassNames(id, source),
      ...Object.values(start).flatMap((classes) => classes.split(" ")),
      ...UNUSUAL,
    ])
    expect(classNames.filter((name) => !known.has(name))).toEqual([])
    expect(withoutClasses(id, file)).toBe(withoutClasses(id, unedited))
  })

  it("has no class with a name that the CLI would cut out", async () => {
    expect(WITH_NAMES.map(findClassProblem)).toEqual(WITH_NAMES.map(() => null))
    expect(await finish(WITH_NAMES)).toBe(unedited)
  })
})

function addToEach(
  start: CatalogStyle["rules"],
  classes: ReadonlyArray<string>
) {
  return Object.fromEntries(
    Object.entries(start).map(([ruleId, old]) => [
      ruleId,
      [old, ...classes].join(" ").trim(),
    ])
  )
}

function listClassNames(id: string, file: string): Array<string> {
  return findClassSlots(`${id}.tsx`, file)
    .flat()
    .flatMap(({ text }) => text.split(" "))
}

/** The code around the classes. */
function withoutClasses(id: string, file: string): string {
  const literals = findClassSlots(`${id}.tsx`, file).flat()
  return applyEdits(
    file,
    literals.map((literal) => ({ ...literal, text: `""` }))
  )
}
