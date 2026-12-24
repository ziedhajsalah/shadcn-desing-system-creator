import { cva as createVariants } from "class-variance-authority"
import { createContext, use } from "react"
import { mergeRules } from "./merge-rules"
import type { Rules } from "./merge-rules"

/*
 * Gives the components in `<version>/preview` the classes of their rules. An
 * install writes those into the files. Here the rules can change at any time, so
 * the components read them each time they render.
 */

/**
 * The rules of the components inside it. When they change, every component that
 * uses them renders again, also in an open popup, and keeps its state.
 */
export const RulesContext = createContext<Rules>({})

/** The classes for a string with `cn-*` names. Only works while rendering. */
export function withRules(text: string): string {
  return mergeRules(text, readRules())
}

export type { VariantProps } from "class-variance-authority"

/**
 * `cva`, with the classes of the rules in the base and in each option. The
 * function that it returns only works while rendering.
 */
export const cva: typeof createVariants = (base, config) => {
  const create = (rules: Rules) =>
    createVariants(mergeInside(base, rules), mergeInside(config, rules))
  // A component calls cva() once, when its file loads. So keep the variants for
  // the rules that all elements on the page have at the moment.
  let latest: readonly [Rules, ReturnType<typeof create>] | null = null

  return (props) => {
    const rules = readRules()
    if (latest?.[0] !== rules) latest = [rules, create(rules)]
    return latest[1](props)
  }
}

/**
 * Not a hook: React allows `use` in conditions and in any function that runs
 * during a render. The components need that, because some of their classes are
 * on elements that are not always there.
 */
function readRules(): Rules {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return use(RulesContext)
}

/** A copy of plain data, with the classes of the rules in each string. */
function mergeInside<T>(data: T, rules: Rules): T
function mergeInside(data: unknown, rules: Rules): unknown {
  if (typeof data === "string") return mergeRules(data, rules)
  if (typeof data !== "object" || data === null) return data
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, mergeInside(value, rules)])
  )
}
