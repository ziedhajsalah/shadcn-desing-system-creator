import { twMerge } from "cn"
import type { RuleId } from "../../src/domain/catalog.ts"

/**
 * One class for each thing the editor changes, from "Component controls" in the
 * spec. The last group has no control of its own, but completes one: the rest
 * of the focus ring, and the opacity that makes a disabled part look disabled.
 */
const EDITED_CLASSES = [
  // Size
  ...["h-1", "px-1", "py-1", "gap-1"],
  // Shape
  ...["rounded-sm", "border-2"],
  // Colour
  ...["bg-red-500", "text-red-500", "border-red-500"],
  // Type
  ...["text-sm", "font-bold", "tracking-tight"],
  // Effects
  ...["shadow-md", "ring-2"],
  ...["ring-red-500", "outline-2", "outline-red-500", "opacity-50"],
]

/**
 * What may stay in a component's source: arrangement and behaviour. Listed so
 * that a class of a new kind stops the sync until someone decides where it
 * belongs.
 */
const LAYOUT_CLASSES = [
  /^(group|peer|@container)(\/|$)/,
  /^(flex|inline-flex|grid|sr-only|isolate|relative|absolute|fixed)$/,
  /^(shrink-0|whitespace-nowrap)$/,
  /^(pointer-events-none|select-none|outline-none|outline-hidden)$/,
  /^(items|justify|self|place|flex|grid|auto-rows|col|row)-/,
  /^(w|min-w|max-h|overflow|line-clamp)-/,
  /^-?(z|inset|inset-x|inset-y|top|right|bottom|left)-/,
  /^-?(translate|translate-x|translate-y|origin)-/,
  /^(cursor|transition|animate)-/,
]

/** Names shadcn's CLI resolves during install. They must stay as they are. */
const RESERVED_NAMES: ReadonlySet<string> = new Set([
  "cn-font-heading",
  "cn-menu-target",
  "cn-menu-translucent",
])

export type ClassKind = "rule" | "reserved" | "look" | "layout" | "unknown"

/** Says what a class in a component's source is for. */
export function classifyClass(className: string): ClassKind {
  if (RESERVED_NAMES.has(className)) return "reserved"
  if (isRuleName(className)) return "rule"
  const utility = withoutVariants(className)
  if (EDITED_CLASSES.some((edited) => conflicts(edited, utility))) return "look"
  if (LAYOUT_CLASSES.some((pattern) => pattern.test(utility))) return "layout"
  return "unknown"
}

export function isRuleName(className: string): className is RuleId {
  return className.startsWith("cn-")
}

export function splitClasses(classes: string): Array<string> {
  return classes.split(/\s+/).filter(Boolean)
}

/**
 * Whether one class would remove the other when merged. This is the merge that
 * makes hard-coded classes cancel edits, so it is also the exact test for which
 * ones do. Both orders count: `pl-2` survives after `px-1`, yet still overrides
 * half of it.
 */
function conflicts(a: string, b: string): boolean {
  return [twMerge(a, b), twMerge(b, a)].some(
    (merged) => splitClasses(merged).length < 2
  )
}

/** `dark:hover:bg-muted` becomes `bg-muted`. Colons in brackets do not count. */
function withoutVariants(className: string): string {
  let depth = 0
  let start = 0
  for (const [index, character] of Array.from(className).entries()) {
    if ("[(".includes(character)) depth++
    else if ("])".includes(character)) depth--
    else if (character === ":" && depth === 0) start = index + 1
  }
  return className.slice(start).replace(/^!|!$/g, "")
}
