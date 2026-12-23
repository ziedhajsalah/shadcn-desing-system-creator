import { __unstable__loadDesignSystem as loadDesignSystem } from "tailwindcss"
import { loadStylesheet } from "./stylesheets"

/** Tailwind remembers all it was asked about. After this many, it starts again. */
const MAX_ANSWERS = 5000

interface Answers {
  readonly tailwind: Awaited<ReturnType<typeof loadDesignSystem>>
  readonly byClass: Map<string, boolean>
}

let latest: Answers | null = null

export type IsKnownClass = (className: string) => boolean

/**
 * Tells whether Tailwind can write CSS for a class. It skips the others without
 * an error. Its stable functions do not tell, so this uses the one that its
 * editor extension uses.
 */
export async function loadKnownClasses(): Promise<IsKnownClass> {
  if (!latest || latest.byClass.size > MAX_ANSWERS) {
    // The theme of the design is not needed: it only changes values.
    const source = `@import "./theme.css";`
    const tailwind = await loadDesignSystem(source, { loadStylesheet })
    latest = { tailwind, byClass: new Map() }
  }
  const { tailwind, byClass } = latest

  return (className) => {
    const known =
      byClass.get(className) ??
      tailwind.candidatesToCss([className])[0] !== null
    byClass.set(className, known)
    return known
  }
}
