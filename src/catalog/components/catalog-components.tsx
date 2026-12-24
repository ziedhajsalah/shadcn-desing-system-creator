import { createContext, use } from "react"
import type { ReactNode } from "react"
import { RulesContext } from "@/catalog/live-rules"
import type { Rules } from "@/catalog/merge-rules"

const VersionContext = createContext<string | null>(null)

interface CatalogComponentsProps {
  /** Whose copy of shadcn's files the components are from. */
  readonly version: string
  /** The classes of their rules. */
  readonly rules: Rules
  readonly children: ReactNode
}

/**
 * Says what the components of this folder are inside it. New rules render them
 * again, and they keep their state. Another version has other components, which
 * start afresh.
 */
export function CatalogComponents({
  version,
  rules,
  children,
}: CatalogComponentsProps) {
  return (
    <VersionContext value={version}>
      <RulesContext value={rules}>{children}</RulesContext>
    </VersionContext>
  )
}

/** The version of the components here. Only works while rendering. */
export function readVersion(): string {
  // Not a hook. `live-rules.ts` says why.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const version = use(VersionContext)
  if (version === null) {
    throw new Error("This is not inside <CatalogComponents>.")
  }
  return version
}
