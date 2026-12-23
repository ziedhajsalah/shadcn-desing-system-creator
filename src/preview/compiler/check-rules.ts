import type { RuleId } from "@/domain/catalog"
import { isSelfContained } from "@/domain/css-text"
import { quote } from "@/domain/design-error"
import type { CompileProblem, StyleRules } from "@/preview/preview-compiler"
import type { IsKnownClass } from "./known-classes"

export interface UsedClass {
  readonly ruleId: RuleId
  readonly className: string
}

/** Every class in the rules, in the order of the rules. */
export function listClasses(rules: StyleRules): ReadonlyArray<UsedClass> {
  return Object.keys(rules)
    .filter(isRuleId)
    .flatMap((ruleId) =>
      (rules[ruleId] ?? "")
        .split(/\s+/)
        .filter((className) => className !== "")
        .map((className) => ({ ruleId, className }))
    )
}

/** What is wrong with the first class that an install could not use, if any. */
export function findProblem(
  classes: ReadonlyArray<UsedClass>,
  isKnown: IsKnownClass
): CompileProblem | null {
  for (const { ruleId, className } of classes) {
    const message = describeProblem(className, isKnown)
    if (message !== null) return { ruleId, message }
  }
  return null
}

function describeProblem(
  className: string,
  isKnown: IsKnownClass
): string | null {
  if (!isSelfContained(className)) {
    return (
      `${quote(className)} is not a complete class. Check its brackets and ` +
      `quotes, and leave out "{", "}" and ";".`
    )
  }
  if (!isKnown(className)) {
    return `Tailwind does not know the class ${quote(className)}.`
  }
  // Such as "[&_.cn-button]:h-8". The elements in the preview have these names.
  const name = /\bcn-[\w-]+/.exec(className)?.[0]
  if (name !== undefined) {
    return (
      `${quote(className)} would not work after an install, which removes ` +
      `names such as ${quote(name)}.`
    )
  }
  return null
}

function isRuleId(id: string): id is RuleId {
  return id.startsWith("cn-")
}
