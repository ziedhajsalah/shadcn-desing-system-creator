import { quote } from "@/domain/design-error"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { CompileProblem } from "@/preview/preview-compiler"
import type { CompileInput } from "./compile-input"
import { isSelfContained } from "@/domain/css-text"

/** Writes the variables where an install writes them: in `@theme inline`. */
export function tokensToCss(
  tokens: CompileInput["tokens"]
): Result<string, CompileProblem> {
  const lines: Array<string> = []

  for (const [id, value] of Object.entries(tokens)) {
    if (!isSelfContained(value)) return fail(brokenValue(id, value))
    // The space before ";" matters: a value can end in a backslash.
    lines.push(`--${id}: ${value} ;`)
  }
  return ok(`@theme inline {\n${lines.join("\n")}\n}`)
}

function brokenValue(id: string, value: string): CompileProblem {
  return {
    ruleId: null,
    message:
      `${quote(value)} is not a complete value for ${id}. Check its brackets ` +
      `and quotes, and leave out "{", "}" and ";".`,
  }
}
