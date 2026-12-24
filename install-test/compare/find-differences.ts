import type { PageStyles } from "./read-styles"

/** One value that is not the same in the preview and in the installed project. */
export interface StyleDifference {
  readonly sample: string
  readonly element: string
  readonly property: string
  readonly preview: string
  readonly installed: string
}

export interface StyleComparison {
  readonly differences: ReadonlyArray<StyleDifference>
  /** How many values were compared. */
  readonly compared: number
}

/** Both pages must have been read with the same samples and elements. */
export function findDifferences(
  preview: PageStyles,
  installed: PageStyles
): StyleComparison {
  const differences: Array<StyleDifference> = []
  let compared = 0

  preview.elements.forEach(({ sample, element, values }, index) => {
    const others = installed.elements[index]?.values ?? null
    if (!values || !others) {
      // Neither page has an icon in a button with text.
      if (values === others) return
      differences.push({
        sample,
        element,
        property: "(the element itself)",
        preview: values ? "exists" : "missing",
        installed: others ? "exists" : "missing",
      })
      return
    }
    preview.properties.forEach((property, position) => {
      const value = values[position] ?? ""
      const other = others[position] ?? ""
      compared++
      if (isSame(value, other)) return
      differences.push({
        sample,
        element,
        property,
        preview: value,
        installed: other,
      })
    })
  })
  return { differences, compared }
}

/**
 * The build of the installed project works out some colours itself, such as
 * `bg-[#ff5500]/50`, and rounds them differently from the browser. The difference
 * is far too small to see: a screen has steps of about 0.004.
 */
const ROUNDING = 0.0001
const NUMBER = /-?\d+(\.\d+)?(e-?\d+)?/g

function isSame(value: string, other: string): boolean {
  if (value === other) return true
  if (value.replaceAll(NUMBER, "0") !== other.replaceAll(NUMBER, "0")) {
    return false
  }
  const others = other.match(NUMBER) ?? []
  return (value.match(NUMBER) ?? []).every(
    (number, index) =>
      Math.abs(Number(number) - Number(others[index])) < ROUNDING
  )
}
