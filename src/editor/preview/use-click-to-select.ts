import { useState } from "react"
import type { StateId } from "@/domain/catalog"
import type { FoundPart } from "@/editor/rules/find-part"
import { pickClickedPart } from "@/editor/rules/pick-clicked-part"
import {
  findSelectedPart,
  selectedState,
  selectionOf,
  stateIdOf,
} from "@/editor/rules/selected-part"
import {
  useDesignStore,
  useView,
  useViewStore,
} from "@/editor/state/editor-context"
import type { Selection } from "@/editor/state/view-store"
import type { ClickedElement } from "@/preview/protocol"

export interface ClickedPart extends FoundPart {
  readonly stateId: StateId
}

interface ClickToSelect {
  /** Selects what someone clicked. */
  readonly selectClicked: (element: ClickedElement) => void
  /** What a click selected, until something else is selected in the panel. */
  readonly clicked: ClickedPart | undefined
}

export function useClickToSelect(): ClickToSelect {
  const { catalog } = useDesignStore()
  const viewStore = useViewStore()
  const [latest, setLatest] = useState<Selection | null>(null)
  const isSelected = useView(({ selection }) => selection === latest)
  const found = latest && isSelected && findSelectedPart(catalog, latest)

  return {
    selectClicked: ({ ruleNames, shownState }) => {
      const current = viewStore.getState().selection
      const selected = findSelectedPart(catalog, current)
      const picked = pickClickedPart(catalog, ruleNames, selected)
      if (!picked) return
      const selection = selectionOf(picked, shownState ?? stateIdOf(current))
      viewStore.setState({ selection })
      setLatest(selection)
    },
    clicked: found
      ? { ...found, stateId: selectedState(latest, found.part.ruleId).id }
      : undefined,
  }
}
