import { use } from "react"
import { RulesContext } from "@/catalog/live-rules"

/**
 * The options that a component has in the design's version of shadcn's files, such
 * as the variants of Button. Each has a rule that starts with `ruleStart`.
 *
 * `known` gives their order. The ones that are not in it come last, as an old
 * version can have options that shadcn has since removed.
 */
export function useOptions<TOption extends string>(
  ruleStart: `cn-${string}-`,
  known: ReadonlyArray<TOption>
): ReadonlyArray<TOption> {
  const options = Object.keys(use(RulesContext))
    .filter((id) => id.startsWith(ruleStart))
    // The types are those of one version.
    .map((id) => id.slice(ruleStart.length) as TOption)
  return [
    ...known.filter((option) => options.includes(option)),
    ...options.filter((option) => !known.includes(option)),
  ]
}
