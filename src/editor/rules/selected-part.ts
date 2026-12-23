import type { Catalog } from "@/domain/catalog"
import type { Selection } from "@/editor/state/view-store"
import type { FoundPart } from "./find-part"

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

/** Selects this part. */
export function selectionOf({ component, part }: FoundPart): Selection {
  return {
    kind: "component",
    componentId: component.id,
    ruleId: part.ruleId,
  }
}
