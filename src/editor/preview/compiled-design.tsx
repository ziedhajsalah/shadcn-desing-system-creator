import { createContext, useContext, useMemo } from "react"
import type { ReactNode } from "react"
import { resolveDesign } from "@/domain/resolve-design"
import type { ResolvedDesign } from "@/domain/resolve-design"
import { useCatalog, useDesign } from "@/editor/state/editor-context"
import type {
  CompileProblem,
  PreviewCompiler,
} from "@/preview/preview-compiler"
import type { ShownComponents } from "@/preview/protocol"
import { useCompile } from "./use-compile"

// Two contexts, because the components change with every edit of a rule, and the
// problem seldom does.
const ComponentsContext = createContext<ShownComponents | null>(null)
const CompileProblemContext = createContext<CompileProblem | null>(null)

/** Compiles the design after each edit. */
export function CompiledDesignProvider({
  compiler,
  children,
}: {
  readonly compiler: PreviewCompiler
  readonly children: ReactNode
}) {
  const { components, problem } = useCompile(compiler, useResolvedDesign())
  return (
    <ComponentsContext value={components}>
      <CompileProblemContext value={problem}>{children}</CompileProblemContext>
    </ComponentsContext>
  )
}

/** Those of the last design that worked. Null until the first result. */
export function useCompiledComponents(): ShownComponents | null {
  return useContext(ComponentsContext)
}

/** What has to be fixed before the current design can be shown, if anything. */
export function useCompileProblem(): CompileProblem | null {
  return useContext(CompileProblemContext)
}

/** Renders again on every edit: only for what shows the whole design. */
export function useResolvedDesign(): ResolvedDesign {
  const catalog = useCatalog()
  const design = useDesign((current) => current)
  return useMemo(() => resolveDesign(design, catalog), [design, catalog])
}
