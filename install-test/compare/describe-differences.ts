import type { ComparedComponent } from "./component"
import { COLOR_SCHEMES } from "./compare-component"
import type { Comparison, Difference } from "./compare-component"

/** How much of each kind the message lists. It counts what it leaves out. */
const LIMITS = { groups: 12, values: 4, places: 3, samples: 6 }

/**
 * Says what differs, where and how. Properties that differ in the same way in the
 * same places are listed once, because one class often changes several.
 */
export function describeDifferences(
  { differences, compared }: Pick<Comparison, "differences" | "compared">,
  component: ComparedComponent
): string {
  const samples = new Set(differences.map(({ sample }) => sample))
  const byProperty = groupBy(
    differences,
    ({ element, property }) => `${element} ${property}`
  )
  const alike = groupBy([...byProperty.values()], (group) =>
    JSON.stringify(group.map((difference) => ({ ...difference, property: "" })))
  )
  const groups = [...alike.values()].map(([group = [], ...others]) => {
    const properties = [group, ...others].map(([first]) => first?.property)
    const values = indent(describeValues(group, component))
    return `${group[0]?.element}: ${properties.join(", ")}\n${values}`
  })

  return [
    `${count(differences.length)} of ${count(compared)} values differ, in ` +
      `${samples.size} of ${component.samples.length} samples.`,
    ...limit(groups, LIMITS.groups, "groups of properties"),
  ].join("\n\n")
}

function describeValues(
  differences: ReadonlyArray<Difference>,
  component: ComparedComponent
): string {
  const byValues = groupBy(
    differences,
    ({ preview, installed }) => `preview:   ${preview}\ninstalled: ${installed}`
  )
  return limit(
    [...byValues].map(
      ([values, group]) =>
        `${values}\n${indent(describePlaces(group, component))}`
    ),
    LIMITS.values,
    "pairs of values"
  ).join("\n")
}

/** Such as "button/default/lg, button/link/lg: hover, focus (dark)". */
function describePlaces(
  differences: ReadonlyArray<Difference>,
  { states }: ComparedComponent
): string {
  const bySample = groupBy(differences, ({ sample }) => sample)
  const byWhen = groupBy([...bySample], ([, group]) => describeWhen(group))
  return limit(
    [...byWhen].map(
      ([when, group]) =>
        `${limit(
          group.map(([sample]) => sample),
          LIMITS.samples,
          "samples"
        ).join(", ")}: ${when}`
    ),
    LIMITS.places,
    "lists of samples"
  ).join("\n")

  function describeWhen(group: ReadonlyArray<Difference>): string {
    const byState = groupBy(group, ({ state }) => state)
    const byScheme = groupBy([...byState], ([, places]) =>
      places.length === COLOR_SCHEMES.length
        ? "light and dark"
        : places.map(({ scheme }) => scheme).join(" and ")
    )
    return [...byScheme]
      .map(([schemes, places]) => {
        const isEvery = places.length === states.length
        const names = places.map(([state]) => state).join(", ")
        return `${isEvery ? "every state" : names} (${schemes})`
      })
      .join("; ")
  }
}

function groupBy<T>(
  items: ReadonlyArray<T>,
  keyOf: (item: T) => string
): Map<string, Array<T>> {
  const groups = new Map<string, Array<T>>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

function limit(
  lines: ReadonlyArray<string>,
  max: number,
  what: string
): Array<string> {
  const rest = lines.length - max
  return rest > 0
    ? [...lines.slice(0, max), `… and ${count(rest)} more ${what}`]
    : [...lines]
}

function indent(text: string): string {
  return text.replaceAll(/^/gm, "  ")
}

function count(value: number): string {
  return value.toLocaleString("en")
}
