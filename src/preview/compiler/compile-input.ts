import type { ResolvedDesign } from "@/domain/resolve-design"
import { needsCompile } from "@/preview/compiled-tokens"
import type { StyleRules } from "@/preview/preview-compiler"

/** The parts of a design that the component CSS depends on. */
export interface CompileInput {
  readonly rules: StyleRules
  /** Theme variables by id, such as "shadow-md". */
  readonly tokens: Readonly<Record<string, string>>
}

export function toCompileInput({
  rules,
  tokens,
}: ResolvedDesign): CompileInput {
  const shared = Object.entries(tokens.shared)
  return {
    rules,
    tokens: Object.fromEntries(shared.filter(([id]) => needsCompile(id))),
  }
}
