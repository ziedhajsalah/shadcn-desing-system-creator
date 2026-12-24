import { describe, expect, it } from "vitest"
import { catalogs, currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { canUpgrade, upgradeDesign } from "@/domain/upgrade/upgrade-design"
import { createTestCatalog } from "./test-version/create-test-catalog"

const [, ...older] = catalogs
const versions = [...older, createTestCatalog(currentCatalog)]

describe.each(versions)("an upgrade from $version", (from) => {
  const styles = from.styles.filter(({ id }) =>
    canUpgrade(createDesign(from, id, "Shop"), currentCatalog)
  )

  it("exists", () => {
    expect(styles.length).toBeGreaterThan(0)
  })

  it.each(styles)("makes $label the newest $label", ({ id }) => {
    const design = createDesign(from, id, "Shop")

    expect(upgradeDesign(design, from, currentCatalog)).toMatchObject({
      ok: true,
      value: { design: createDesign(currentCatalog, id, "Shop") },
    })
  })

  it.each(styles)("keeps a change to each part of $label", ({ id, rules }) => {
    const design = {
      ...createDesign(from, id, "Shop"),
      // The first class is gone, and there is a new one.
      rules: Object.fromEntries(
        Object.entries(rules).map(([ruleId, classes]) => [
          ruleId,
          `${classes.replace(/^\S+\s*/, "")} opacity-37`,
        ])
      ),
    }
    const upgraded = upgradeDesign(design, from, currentCatalog)

    if (!upgraded.ok) throw new Error(upgraded.error.message)
    const start = currentCatalog.styles.find((style) => style.id === id)
    for (const ruleId of Object.keys(start?.rules ?? {}) as Array<RuleId>) {
      const isShared = Object.hasOwn(rules, ruleId)
      const classes = upgraded.value.design.rules[ruleId]
      if (isShared) expect(classes, ruleId).toMatch(/(^| )opacity-37$/)
      else expect(classes, ruleId).toBeUndefined()
    }
  })
})

it("the test version has one or two differences of each kind", () => {
  const from = createTestCatalog(currentCatalog)
  const design = createDesign(from, "nova", "Shop")
  const upgraded = upgradeDesign(design, from, currentCatalog)
  if (!upgraded.ok) throw new Error(upgraded.error.message)

  const { theme, components } = upgraded.value.changes
  expect(theme.map(({ group, id }) => `${group} ${id}`)).toEqual([
    "shared radius",
    "light primary",
  ])
  expect(
    components.map(({ label, hasNewCode, parts }) => ({
      label,
      hasNewCode,
      parts: parts.map((part) => `${part.kind}: ${part.label}`),
    }))
  ).toEqual([
    { label: "Button", hasNewCode: false, parts: ["changed: Size default"] },
    { label: "Card", hasNewCode: false, parts: ["changed: Base"] },
    {
      label: "Badge",
      hasNewCode: true,
      parts: ["new: Variant ghost", "gone: Variant plain"],
    },
  ])
})
