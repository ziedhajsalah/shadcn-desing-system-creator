import type { ComponentProps } from "react"
import { Badge } from "@/catalog/components/badge"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { useOptions } from "./layout/use-options"
import { ICON_PLACES, WithIcon } from "./layout/with-icon"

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

/** Badge in every variant and state, and with an icon. */
export function BadgeSample() {
  const variants = useOptions("cn-badge-variant-", VARIANTS)
  return (
    <SampleSection
      title="Badge"
      note="For hover and focus the badge is a link, because other badges do not react."
    >
      <SampleTable
        label="Badge variants and states"
        rowKind="Variant"
        rows={variants}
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
      <SampleTable
        label="Badges with an icon"
        rowKind="Icon"
        rows={ICON_PLACES}
        columnKind="Variant"
        columns={["default"]}
        nameOf={(place, variant) => `badge/${place}/${variant}`}
        renderSample={(place, variant) => (
          <Badge variant={variant}>
            <WithIcon place={place}>Badge</WithIcon>
          </Badge>
        )}
      />
    </SampleSection>
  )
}

function isForLinks(state: ShownState): boolean {
  return state === "hover" || state === "focus"
}
