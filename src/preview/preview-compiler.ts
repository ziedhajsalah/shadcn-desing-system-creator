import type { RuleId } from "@/domain/catalog"
import type { ResolvedDesign } from "@/domain/resolve-design"
import type { Result } from "@/domain/result"

export type StyleRules = ResolvedDesign["rules"]

/** Why a design could not be compiled. */
export interface CompileProblem {
  /** The rule to fix, or null when the problem is somewhere else. */
  readonly ruleId: RuleId | null
  /** For people. It quotes what they typed, so show it as text, not as HTML. */
  readonly message: string
}

/** What the preview needs to show a design. One is of no use without the other. */
export interface ComponentCss {
  /** The class list of each rule, for the components. */
  readonly rules: StyleRules
  /** The CSS of all classes on the page, in Tailwind's order. */
  readonly css: string
}

/** The CSS of all components, or what has to be fixed first. */
export type CompileResult = Result<ComponentCss, CompileProblem>

/** Turns a design into the CSS that its components have in the preview. */
export interface PreviewCompiler {
  /**
   * Never rejects. Answers come in the order of the calls, so the last answer
   * always belongs to the latest edit. When edits come faster than they can be
   * compiled, the ones in between are skipped and answer "superseded".
   *
   * Ask on every edit: when nothing changed that needs a compile, the answer is
   * the same as the last one and costs nothing.
   */
  compile: (design: ResolvedDesign) => Promise<CompileResult | "superseded">
  /** Frees the compiler's memory. A later `compile` starts it again. */
  dispose: () => void
}
