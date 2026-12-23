import { fail, ok } from "@/domain/result"
import type { CompileResult } from "@/preview/preview-compiler"
import { buildCss } from "./build-css"
import { findProblem, listClasses } from "./check-rules"
import type { CompileInput } from "./compile-input"
import { loadKnownClasses } from "./known-classes"
import { showStates } from "./show-states"
import { staticClasses } from "./static-classes"
import { tokensToCss } from "./tokens-to-css"

/** Compiles the CSS of the whole page with Tailwind. Never rejects. */
export async function compileCss({
  tokens,
  rules,
}: CompileInput): Promise<CompileResult> {
  const theme = tokensToCss(tokens)
  if (!theme.ok) return theme

  try {
    const classes = listClasses(rules)
    const problem = findProblem(classes, await loadKnownClasses())
    if (problem) return fail(problem)

    // All in one stylesheet, because only then are they in Tailwind's order.
    const classNames = classes.map(({ className }) => className)
    const css = await buildCss(
      theme.value,
      new Set([...staticClasses, ...classNames])
    )
    return ok({ css: showStates(css), rules })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return fail({
      ruleId: null,
      message: `Tailwind could not compile: ${message}`,
    })
  }
}
