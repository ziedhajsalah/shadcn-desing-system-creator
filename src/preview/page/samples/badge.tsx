import type { ComponentProps } from "react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"

const VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const satisfies ReadonlyArray<ComponentProps<typeof Badge>["variant"]>

const STATES = [
  "default",
  "hover",
  "focus",
  "invalid",
] as const satisfies ReadonlyArray<ShownState>

/** Badge in every variant and state. */
export function BadgeSample() {
  return (
    <SampleSection
      title="Badge"
      note="For hover and focus the badge is a link, because other badges do not react."
    >
      <SampleTable
        label="Badge variants and states"
        rowKind="Variant"
        rows={VARIANTS}
        columnKind="State"
        columns={STATES}
        nameOf={(variant, state) => `badge/${variant}/${state}`}
        renderSample={(variant, state) => (
          <Badge
            variant={variant}
            render={isForLinks(state) ? <a href="#badge" /> : undefined}
            {...showState(state)}
          >
            Badge
          </Badge>
        )}
      />
    </SampleSection>
  )
}

function isForLinks(state: ShownState): boolean {
  return state === "hover" || state === "focus"
}
