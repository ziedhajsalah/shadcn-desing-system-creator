import type { FoundPart } from "@/editor/rules/find-part"
import { selectionOf, stateIdOf } from "@/editor/rules/selected-part"
import { useViewStore } from "@/editor/state/editor-context"

export const INSPECTOR_ID = "inspector"

/** Returns a function that selects a part and moves the focus to its controls. */
export function useGoToPart(): (found: FoundPart) => void {
  const viewStore = useViewStore()
  return (found) => {
    viewStore.setState(({ selection }) => ({
      selection: selectionOf(found, stateIdOf(selection)),
    }))
    document.getElementById(INSPECTOR_ID)?.focus()
  }
}
