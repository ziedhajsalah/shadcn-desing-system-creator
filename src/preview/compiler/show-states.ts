import { SHOWN_STATE } from "@/preview/page/samples/layout/shown-state"

/** The state of a sample that each of these stands for. */
const STATES: Readonly<Record<string, string>> = {
  hover: "hover",
  focus: "focus",
  "focus-visible": "focus",
  "focus-within": "focus",
}

/**
 * These pseudo-classes. The other alternatives are texts in which `:hover` is
 * something else, so that they are skipped as a whole: a comment, an escaped
 * character in a class name, a string, and a pseudo-element, after which `:is()`
 * is not allowed.
 */
const PSEUDO_CLASS =
  /\/\*.*?\*\/|\\.|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|::[\w-]+(?:\([^)]*\))?(?::[\w-]+)*|:(hover|focus|focus-visible|focus-within)(?![\w-])/gs

/** Tailwind puts each block on lines of its own, with two spaces for each level. */
const MOUSE_ONLY = /^( *)@media \(hover: hover\) \{\n(.*?)^\1\}$/gms

/**
 * Lets samples show how they look with the mouse on them or with the focus. The
 * CSS then applies to an element with the attribute `SHOWN_STATE` as if it had
 * the real state. What the real mouse and keyboard do stays the same: `:is()`
 * with an attribute counts as much as the pseudo-class alone.
 */
export function showStates(css: string): string {
  return css
    .replace(MOUSE_ONLY, addForTouch)
    .replace(PSEUDO_CLASS, (text, name?: string) =>
      name ? `:is(${text}, ${attributeFor(name)})` : text
    )
}

/**
 * Tailwind's `hover:` does nothing on a device without a mouse. There, the
 * samples still have to show it, but a tap must not.
 */
function addForTouch(block: string, indent: string, rules: string): string {
  const forSamples = rules.replace(PSEUDO_CLASS, (text, name?: string) =>
    name === "hover" ? attributeFor(name) : text
  )
  if (forSamples === rules) return block
  return `${block}\n${indent}@media not (hover: hover) {\n${forSamples}${indent}}`
}

function attributeFor(pseudoClass: string): string {
  return `[${SHOWN_STATE}="${STATES[pseudoClass]}"]`
}
