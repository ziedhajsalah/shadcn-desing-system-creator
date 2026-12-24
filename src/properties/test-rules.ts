import { catalogs } from "@/catalog"

const everyRule = catalogs.flatMap(({ components, styles }) => {
  const parts = components.flatMap((component) => component.parts)
  return styles.flatMap(({ rules }) =>
    parts.map(({ ruleId }) => ({ ruleId, classes: rules[ruleId] ?? "" }))
  )
})

/**
 * Every rule of every starting style with its real class list, for tests. Many
 * lists are the same in more than one style or version, and are here once.
 */
export const TEST_RULES = [
  ...new Map(
    everyRule.map((rule) => [`${rule.ruleId} ${rule.classes}`, rule])
  ).values(),
]
