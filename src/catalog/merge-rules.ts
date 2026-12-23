import { twMerge } from "cn"
import type { CatalogStyle, RuleId } from "@/domain/catalog"

export type Rules = CatalogStyle["rules"]

/**
 * What an install writes in place of a string of classes with `cn-*` names: the
 * classes of its rules, then the component's own, which win.
 *
 * shadcn's `transformStyle` does this while it installs a component. It needs
 * Node, so the preview cannot use it. `src/export/preview-classes.test.tsx`
 * compares the two for every component.
 *
 * The names of the rules stay in front of the component's own classes, so that
 * the preview can tell which rules an element has. An install removes them.
 */
export function mergeRules(text: string, rules: Rules): string {
  const names = text.split(/\s+/)
  const added = names
    .filter(isRuleId)
    .flatMap((id) => rules[id] ?? [])
    .join(" ")
    .trim()
  // shadcn leaves the string as it is when there is nothing to add.
  const merged = added === "" ? names : twMerge(added, text).split(" ")

  return merged
    .map((name) => REPLACED_BY_THE_CLI.get(name) ?? name)
    .filter((name) => name !== "")
    .join(" ")
}

/**
 * Names without a rule. shadcn's CLI replaces them last, with what the settings
 * of the project ask for. These are the settings that `shadcn init` starts with.
 */
const REPLACED_BY_THE_CLI: ReadonlyMap<string, string> = new Map([
  ["cn-font-heading", "font-heading"],
  ["cn-menu-target", ""],
  ["cn-menu-translucent", ""],
])

function isRuleId(name: string): name is RuleId {
  return name.startsWith("cn-")
}
