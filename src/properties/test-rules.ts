import { currentCatalog } from "@/catalog"

const parts = currentCatalog.components.flatMap((component) => component.parts)

/** Every rule of every starting style with its real class list, for tests. */
export const TEST_RULES = currentCatalog.styles.flatMap(({ rules }) =>
  parts.map(({ ruleId }) => ({ ruleId, classes: rules[ruleId] ?? "" }))
)
