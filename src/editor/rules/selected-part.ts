import type { Catalog, RuleId, StateId } from "@/domain/catalog"
import type { FoundPart } from "@/domain/find-part"
import type { Selection } from "@/editor/state/view-store"
import { statesOf } from "@/properties/states"
import type { PartState } from "@/properties/states"

/** The part whose controls are shown, or undefined for a theme section. */
export function findSelectedPart(
  { components }: Catalog,
  selection: Selection
): FoundPart | undefined {
  if (selection.kind !== "component") return undefined
  const { componentId, ruleId } = selection

  const component = components.find(({ id }) => id === componentId)
  const part =
    component?.parts.find((candidate) => candidate.ruleId === ruleId) ??
    component?.parts[0]
  return component && part && { component, part }
}

/** The state of the selected part that the controls are for. */
export function selectedState(selection: Selection, ruleId: RuleId): PartState {
  const states = statesOf(ruleId)
  return states.find(({ id }) => id === stateIdOf(selection)) ?? states[0]
}

/** The state that was chosen, if one was. */
export function stateIdOf(selection: Selection): StateId | undefined {
  return selection.kind === "component" ? selection.stateId : undefined
}

/** Selects this part, in this state if it can be in it. */
export function selectionOf(
  { component, part }: FoundPart,
  stateId?: StateId
): Selection {
  return {
    kind: "component",
    componentId: component.id,
    ruleId: part.ruleId,
    // Not kept for a part that cannot be in it, or it would come back later.
    stateId: statesOf(part.ruleId).find(({ id }) => id === stateId)?.id,
  }
}
