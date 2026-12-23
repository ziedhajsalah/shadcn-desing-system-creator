import { createContext, useContext, useMemo } from "react"
import type { ReactNode } from "react"
import { resolveDesign } from "@/domain/resolve-design"
import type { ResolvedDesign } from "@/domain/resolve-design"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import type {
  CompileProblem,
  ComponentCss,
  PreviewCompiler,
} from "@/preview/preview-compiler"
import { useComponentCss } from "./use-component-css"

// Two contexts, because the CSS changes with every edit of a rule, and the
// problem seldom does.
const ComponentCssContext = createContext<ComponentCss | null>(null)
const CompileProblemContext = createContext<CompileProblem | null>(null)

/** Compiles the design after each edit. */
export function CompiledDesignProvider({
  compiler,
  children,
}: {
  readonly compiler: PreviewCompiler
  readonly children: ReactNode
}) {
  const { css, problem } = useComponentCss(compiler, useResolvedDesign())
  return (
    <ComponentCssContext value={css}>
      <CompileProblemContext value={problem}>{children}</CompileProblemContext>
    </ComponentCssContext>
  )
}

/** The CSS of the last design that worked. Null until the first result. */
export function useCompiledCss(): ComponentCss | null {
  return useContext(ComponentCssContext)
}

/** What has to be fixed before the current design can be shown, if anything. */
export function useCompileProblem(): CompileProblem | null {
  return useContext(CompileProblemContext)
}

/** Renders again on every edit: only for what shows the whole design. */
export function useResolvedDesign(): ResolvedDesign {
  const { catalog } = useDesignStore()
  const design = useDesign((current) => current)
  return useMemo(() => resolveDesign(design, catalog), [design, catalog])
}
