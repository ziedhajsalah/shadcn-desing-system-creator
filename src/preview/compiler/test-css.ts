/** Test helper. Where the CSS of a class starts, or -1. */
export function findPlace(css: string, className: string): number {
  return css.search(toSelector(className))
}

/**
 * Test helper. Each declaration of a class, after the selectors and conditions
 * around it, where "&" stands for the class. So two classes that do the same give
 * the same list.
 */
export function findDeclarations(
  css: string,
  className: string
): ReadonlyArray<string> {
  const selector = toSelector(className)
  const found: Array<string> = []
  const around: Array<string> = []

  // Tailwind puts each of them on a line of its own.
  for (const line of css.split("\n").map((text) => text.trim())) {
    if (line.endsWith("{")) around.push(line)
    else if (line === "}") around.pop()
    else if (around.some((text) => selector.test(text))) {
      found.push([...around, line].join(" ").replace(selector, "&"))
    }
  }
  return found
}

function toSelector(className: string): RegExp {
  // A stylesheet has a backslash before each character that a name cannot have.
  const escaped = className.replace(/[^\w-]/g, "\\\\\\$&")
  return new RegExp(`\\.${escaped}(?![\\w\\\\-])`)
}
