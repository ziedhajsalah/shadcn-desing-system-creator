import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import type { StateId } from "@/domain/catalog"
import { ColorSchemeSwitch } from "@/editor/controls/color-scheme-switch"
import {
  useDesign,
  useDesignStore,
  useView,
  useViewStore,
} from "@/editor/state/editor-context"
import { hasSample } from "@/preview/page/samples"
import { PROPERTIES } from "@/properties/property-groups"
import { hasDarkValue, statesOf } from "@/properties/states"
import { classesOf } from "./class-lists"
import type { FoundPart } from "./find-part"
import { OtherClassesField } from "./other-classes-field"
import { PartSelect } from "./part-select"
import { PropertyPanel } from "./property-panel"
import { ResetPartButton } from "./reset-part-button"
import { selectedState, selectionOf } from "./selected-part"
import { describeStates } from "./state-labels"
import { StateSelect } from "./state-select"

/** Edits a component, one part and one state at a time. */
export function ComponentPanel({ component, part }: FoundPart) {
  const id = useId()
  const { catalog } = useDesignStore()
  const viewStore = useViewStore()
  const { ruleId } = part
  const states = statesOf(ruleId)
  // The same object each time, because they all come from one table.
  const state = useView(({ selection }) => selectedState(selection, ruleId))
  const isMissing =
    useView(({ previewView }) => previewView === "component") &&
    !hasSample(component.id)
  const hasDark = useDesign((design) => {
    const classes = classesOf(design, catalog, ruleId)
    return PROPERTIES.some((property) => hasDarkValue(property, classes, state))
  })

  function select(next: FoundPart["part"], stateId: StateId) {
    viewStore.setState({
      selection: selectionOf({ component, part: next }, stateId),
    })
  }

  return (
    <>
      {isMissing && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs">
          The Component preview does not show {component.label} yet. Look at the
          example pages, such as Dashboard, to see your changes.
        </p>
      )}
      <div className="grid gap-2">
        <Choice label="Part" id={`${id}-part`}>
          <PartSelect
            id={`${id}-part`}
            parts={component.parts}
            value={ruleId}
            onChange={(next) => {
              const found = component.parts.find((one) => one.ruleId === next)
              if (found) select(found, state.id)
            }}
          />
        </Choice>
        {states.length > 1 && (
          <Choice label={describeStates(states)} id={`${id}-state`}>
            <StateSelect
              id={`${id}-state`}
              ruleId={ruleId}
              states={states}
              value={state.id}
              onChange={(stateId) => select(part, stateId)}
            />
          </Choice>
        )}
        {hasDark && (
          <Choice label="Preview">
            <ColorSchemeSwitch label="Preview this part in" />
          </Choice>
        )}
      </div>
      {/* The key gives each part and state undo steps and drafts of its own. */}
      <PropertyPanel
        key={`${ruleId} ${state.id}`}
        component={component}
        part={part}
        state={state}
      />
      <OtherClassesField key={ruleId} ruleId={ruleId} />
      <ResetPartButton ruleId={ruleId} />
    </>
  )
}

interface ChoiceProps {
  readonly label: string
  /** The id of the control. A group of buttons has a label of its own. */
  readonly id?: string
  readonly children: ReactNode
}

function Choice({ label, id, children }: ChoiceProps) {
  return (
    <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-center">
      {id ? (
        <Label htmlFor={id}>{label}</Label>
      ) : (
        <span aria-hidden className="text-sm font-medium">
          {label}
        </span>
      )}
      {children}
    </div>
  )
}
