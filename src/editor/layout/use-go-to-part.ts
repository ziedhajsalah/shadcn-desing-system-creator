import type { FoundPart } from "@/editor/rules/find-part"
import { useViewStore } from "@/editor/state/editor-context"

export const INSPECTOR_ID = "inspector"

/** Returns a function that selects a part and moves the focus to its controls. */
export function useGoToPart(): (found: FoundPart) => void {
  const viewStore = useViewStore()
  return ({ component, part }) => {
    viewStore.setState({
      selection: {
        kind: "component",
        componentId: component.id,
        ruleId: part.ruleId,
      },
    })
    document.getElementById(INSPECTOR_ID)?.focus()
  }
}
