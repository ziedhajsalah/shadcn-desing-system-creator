import { compile } from "tailwindcss"
import { fail, ok } from "@/domain/result"
import type {
  CompileProblem,
  CompileResult,
  StyleRules,
} from "@/preview/preview-compiler"
import type { CompileInput } from "./compile-input"
import { loadModifierOrder } from "./modifier-order"
import { findRuleUsing, rulesToCss, unknownClass } from "./rules-to-css"
import { showStates } from "./show-states"
import { loadStylesheet } from "./stylesheets"
import { tokensToCss } from "./tokens-to-css"

/** Compiles the component CSS with Tailwind. Never rejects. */
export async function compileCss({
  tokens,
  rules,
}: CompileInput): Promise<CompileResult> {
  const theme = tokensToCss(tokens)
  if (!theme.ok) return theme

  try {
    const components = rulesToCss(rules, await loadModifierOrder())
    if (!components.ok) return components
    const source = [
      `@import "./theme.css";`,
      theme.value,
      components.value,
    ].join("\n")
    const { build } = await compile(source, { loadStylesheet })
    // No class names: page.css already has the utilities.
    return ok(showStates(build([])))
  } catch (error) {
    return fail(describeFailure(error, rules))
  }
}

/** All of Tailwind's messages about one class start this way. */
const CLASS_IN_MESSAGE = /utility class `([^`]+)`/

function describeFailure(error: unknown, rules: StyleRules): CompileProblem {
  const message = error instanceof Error ? error.message : String(error)
  const className = CLASS_IN_MESSAGE.exec(message)?.[1]
  if (className === undefined) {
    return { ruleId: null, message: `Tailwind could not compile: ${message}` }
  }
  return unknownClass(findRuleUsing(className, rules), className)
}
