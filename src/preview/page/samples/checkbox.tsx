import type { ComponentProps } from "react"
import { Checkbox } from "@/catalog/2026-12/preview/checkbox"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { stayAsItIs } from "./layout/stay-as-it-is"

/** The look of FieldLabel around a checkbox. */
const BOX =
  "group/field-label rounded-lg border p-2.5 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5"

const EXAMPLES = [
  "unchecked",
  "checked",
  "with-label",
  "in-box",
  "in-box-checked",
] as const

type Example = (typeof EXAMPLES)[number]

/** The classes of the label that an example has. */
const LABELS: Readonly<Record<Example, string | null>> = {
  unchecked: null,
  checked: null,
  "with-label": "",
  "in-box": BOX,
  "in-box-checked": BOX,
}

const STATES = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
] as const satisfies ReadonlyArray<ShownState>

/**
 * Checkbox in every state, checked or not, with a label beside it, and in a label
 * with a border. A click does not check it, or it would no longer show what its row
 * says.
 */
export function CheckboxSample() {
  return (
    <SampleSection
      title="Checkbox"
      note="A disabled checkbox only looks faded inside shadcn's Field, like those with a label."
    >
      <SampleTable
        label="Checkbox states"
        rowKind="Example"
        rows={EXAMPLES}
        columnKind="State"
        columns={STATES}
        nameOf={(example, state) => `checkbox/${example}/${state}`}
        renderSample={(example, state) => (
          <CheckboxExample
            example={example}
            checked={isChecked(example)}
            onCheckedChange={stayAsItIs}
            {...showState(shownBy(example, state))}
          />
        )}
      />
    </SampleSection>
  )
}

function isChecked(example: Example): boolean {
  return example === "checked" || example === "in-box-checked"
}

/** A checkbox that is only checked shows the state "selected". */
function shownBy(example: Example, state: ShownState): ShownState {
  return isChecked(example) && state === "default" ? "selected" : state
}

type CheckboxExampleProps = ComponentProps<typeof Checkbox> & {
  readonly example: Example
}

/**
 * The groups have the names that shadcn's own Field and FieldLabel give them.
 * Checkbox's rule needs them: to fade a disabled checkbox, and to show the focus on
 * the box around it.
 */
function CheckboxExample({ example, ...props }: CheckboxExampleProps) {
  const look = LABELS[example]
  return look === null ? (
    <Checkbox aria-label="Checkbox" {...props} />
  ) : (
    <label className={`group/field flex items-center gap-2 text-sm ${look}`}>
      <Checkbox {...props} />
      <span className="group-has-disabled/field:opacity-50">Label</span>
    </label>
  )
}
