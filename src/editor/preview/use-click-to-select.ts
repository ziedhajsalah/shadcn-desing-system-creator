import { useState } from "react"
import type { RuleId } from "@/domain/catalog"
import type { FoundPart } from "@/editor/rules/find-part"
import { pickClickedPart } from "@/editor/rules/pick-clicked-part"
import { findSelectedPart, selectionOf } from "@/editor/rules/selected-part"
import {
  useDesignStore,
  useView,
  useViewStore,
} from "@/editor/state/editor-context"
import type { Selection } from "@/editor/state/view-store"

interface ClickToSelect {
  /** Selects what someone clicked. Takes what the preview sends. */
  readonly selectClicked: (
    ruleNames: ReadonlyArray<ReadonlyArray<RuleId>>
  ) => void
  /** The part that a click selected, until something else is selected. */
  readonly clickedPart: FoundPart | undefined
}

export function useClickToSelect(): ClickToSelect {
  const { catalog } = useDesignStore()
  const viewStore = useViewStore()
  const [clicked, setClicked] = useState<Selection | null>(null)
  const isSelected = useView(({ selection }) => selection === clicked)
  return {
    selectClicked: (ruleNames) => {
      const selected = findSelectedPart(catalog, viewStore.getState().selection)
      const found = pickClickedPart(catalog, ruleNames, selected)
      if (!found) return
      const selection = selectionOf(found)
      viewStore.setState({ selection })
      setClicked(selection)
    },
    clickedPart:
      isSelected && clicked ? findSelectedPart(catalog, clicked) : undefined,
  }
}
