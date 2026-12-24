import type { CatalogPart } from "@/domain/catalog"
import { resolveDesign } from "@/domain/resolve-design"
import type { BuiltDesign } from "./built-design"
import type { ChangeKind, ComponentChange, PartChange } from "./design-changes"

/**
 * The components with other classes or other code. The same classes in another
 * order look the same. What only the old version has comes last.
 */
export function compareComponents(
  before: BuiltDesign,
  after: BuiltDesign
): Array<ComponentChange> {
  const oldRules = resolveDesign(before.design, before.catalog).rules
  const newRules = resolveDesign(after.design, after.catalog).rules

  function compareParts(
    oldParts: ReadonlyArray<CatalogPart>,
    newParts: ReadonlyArray<CatalogPart>
  ): Array<PartChange> {
    return pairById(oldParts, newParts, ({ ruleId }) => ruleId).flatMap(
      ({ kind, newest: { ruleId, label } }) => {
        const removed = subtract(oldRules[ruleId], newRules[ruleId])
        const added = subtract(newRules[ruleId], oldRules[ruleId])
        const isSame = removed.length === 0 && added.length === 0
        if (kind === "changed" && isSame) return []
        const isEdited = Object.hasOwn(before.design.rules, ruleId)
        return [{ kind, ruleId, label, removed, added, isEdited }]
      }
    )
  }

  return pairById(
    before.catalog.components,
    after.catalog.components,
    ({ id }) => id
  ).flatMap(({ kind, newest: { id, label }, older, newer }) => {
    const parts = compareParts(older?.parts ?? [], newer?.parts ?? [])
    const hasNewCode =
      kind === "changed" && older?.fingerprint !== newer?.fingerprint
    if (kind === "changed" && !hasNewCode && parts.length === 0) return []
    return [{ kind, id, label, hasNewCode, parts }]
  })
}

interface Pair<T> {
  readonly kind: ChangeKind
  readonly older?: T
  readonly newer?: T
  /** The newer one, or the older one if there is no other. */
  readonly newest: T
}

function pairById<T>(
  older: ReadonlyArray<T>,
  newer: ReadonlyArray<T>,
  idOf: (item: T) => string
): Array<Pair<T>> {
  const findSame = (items: ReadonlyArray<T>, item: T) =>
    items.find((candidate) => idOf(candidate) === idOf(item))

  const inNew = newer.map((item): Pair<T> => {
    const old = findSame(older, item)
    return old === undefined
      ? { kind: "new", newer: item, newest: item }
      : { kind: "changed", older: old, newer: item, newest: item }
  })
  const onlyInOld = older
    .filter((item) => findSame(newer, item) === undefined)
    .map((item): Pair<T> => ({ kind: "gone", older: item, newest: item }))
  return [...inNew, ...onlyInOld]
}

function subtract(classes = "", others = ""): Array<string> {
  const names = split(others)
  return split(classes).filter((name) => !names.includes(name))
}

function split(classes: string): ReadonlyArray<string> {
  return classes.match(/\S+/g) ?? []
}
