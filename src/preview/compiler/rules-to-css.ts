import { cn } from "cn"
import type { RuleId } from "@/domain/catalog"
import { quote } from "@/domain/design-error"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { CompileProblem, StyleRules } from "@/preview/preview-compiler"
import { isSelfContained } from "./css-text"

/**
 * Writes the rules as CSS for Tailwind, in the order of the catalog.
 *
 * They go in the components layer, so utility classes still override them, as
 * they do in a real project.
 */
export function rulesToCss(rules: StyleRules): Result<string, CompileProblem> {
  const lines: Array<string> = []

  for (const ruleId of Object.keys(rules).filter(isRuleId)) {
    const classes = splitClasses(rules[ruleId])
    if (classes.length === 0) continue

    for (const className of classes) {
      // Tailwind takes "@apply --name" for a request to the browser. It would
      // leave the class out without an error.
      if (className.startsWith("--")) {
        return fail(unknownClass(ruleId, className))
      }
      if (!isSelfContained(className)) {
        return fail(brokenClass(ruleId, className))
      }
    }
    // As in an installed component, the last of "px-4 px-2" wins. Tailwind would
    // put them in an order of its own.
    const applied = cn(classes)
    const reset = classes.some(setsFontSize) ? LINE_HEIGHT_RESET : ""
    // The space before ";" matters: a class can end in a backslash.
    lines.push(`.${ruleId} { ${reset}@apply ${applied} ; }`)
  }

  return ok(`@layer components {\n${lines.join("\n")}\n}`)
}

/**
 * `cn` also merges the classes of different rules in an installed component. So
 * `text-[0.8rem]` in a size rule removes the base rule's `text-sm`, along with
 * the line height that `text-sm` also sets. Here both rules stay on the element,
 * so a rule with a font size has to undo the earlier line height itself.
 */
const LINE_HEIGHT_RESET = "--tw-leading: initial; line-height: revert-layer; "

function setsFontSize(className: string): boolean {
  return cn("text-sm", className) === className
}

export function unknownClass(
  ruleId: RuleId | null,
  className: string
): CompileProblem {
  return {
    ruleId,
    message: `Tailwind does not know the class ${quote(className)}.`,
  }
}

export function findRuleUsing(
  className: string,
  rules: StyleRules
): RuleId | null {
  const ruleIds = Object.keys(rules).filter(isRuleId)
  return (
    ruleIds.find((id) => splitClasses(rules[id]).includes(className)) ?? null
  )
}

function brokenClass(ruleId: RuleId, className: string): CompileProblem {
  return {
    ruleId,
    message:
      `${quote(className)} is not a complete class. Check its brackets and ` +
      `quotes, and leave out "{", "}" and ";".`,
  }
}

function isRuleId(id: string): id is RuleId {
  return id.startsWith("cn-")
}

function splitClasses(classes: string | undefined): Array<string> {
  return classes?.split(/\s+/).filter((name) => name !== "") ?? []
}
