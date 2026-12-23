import type { ComponentProps } from "react"
import { Checkbox } from "@/catalog/2026-12/preview/checkbox"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { stayAsItIs } from "./layout/stay-as-it-is"

const EXAMPLES = ["unchecked", "checked", "with-label"] as const

type Example = (typeof EXAMPLES)[number]

const STATES = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
] as const satisfies ReadonlyArray<ShownState>

/**
 * Checkbox in every state, checked or not, and with a label beside it. A click does
 * not check it, or it would no longer show what its row says.
 */
export function CheckboxSample() {
  return (
    <SampleSection
      title="Checkbox"
      note="A disabled checkbox only looks faded inside shadcn's Field, like the one with a label."
    >
      <SampleTable
        label="Checkbox states"
        rowKind="Example"
        rows={EXAMPLES}
        columnKind="State"
        columns={STATES}
        nameOf={(example, state) => `checkbox/${example}/${state}`}
        renderSample={(example, state) =>
          example === "with-label" ? (
            <LabelledCheckbox {...showState(state)} />
          ) : (
            <Checkbox
              aria-label="Checkbox"
              checked={example === "checked"}
              onCheckedChange={stayAsItIs}
              {...showState(shownBy(example, state))}
            />
          )
        }
      />
    </SampleSection>
  )
}

/** A checkbox that is only checked shows the state "selected". */
function shownBy(example: Example, state: ShownState): ShownState {
  return example === "checked" && state === "default" ? "selected" : state
}

/**
 * The group has the name that shadcn's own Field gives it: Checkbox's rule needs
 * it to fade a disabled checkbox.
 */
function LabelledCheckbox(props: ComponentProps<typeof Checkbox>) {
  return (
    <label className="group/field flex items-center gap-2 text-sm">
      <Checkbox checked={false} onCheckedChange={stayAsItIs} {...props} />
      <span className="group-has-disabled/field:opacity-50">Label</span>
    </label>
  )
}
