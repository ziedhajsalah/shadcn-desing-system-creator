import { currentCatalog } from "@/catalog"

const parts = currentCatalog.components.flatMap((component) => component.parts)

/**
 * Every rule of every starting style with its real class list, for tests. Half of
 * the lists are the same in more than one style, and are here once.
 */
export const TEST_RULES = parts.flatMap(({ ruleId }) => {
  const lists = currentCatalog.styles.map(({ rules }) => rules[ruleId] ?? "")
  return [...new Set(lists)].map((classes) => ({ ruleId, classes }))
})
