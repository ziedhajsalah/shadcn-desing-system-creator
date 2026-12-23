import { useMemo } from "react"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import {
  CARD_RULE_ID,
  cardSpacing,
  isCardSpacing,
} from "@/properties/card-spacing"
import { readInherited } from "@/properties/inherited-value"
import type { Length } from "@/properties/length"
import { isCustom } from "@/properties/property-adapter"
import { statesOf } from "@/properties/states"
import type { PartState } from "@/properties/states"
import { classesOf } from "./class-lists"

/**
 * What the card's spacing is, for a value that follows it. Null for any other value,
 * and if no control can show the spacing.
 */
export function useCardSpacing(
  value: unknown,
  state: PartState
): Length | null {
  const { catalog } = useDesignStore()
  const text = useDesign((design) => {
    if (!isCardSpacing(value)) return null
    // The card has other modifiers for its small size than its parts have.
    const [usual, ...others] = statesOf(CARD_RULE_ID)
    const same = others.find(({ id }) => id === state.id) ?? usual
    const classes = classesOf(design, catalog, CARD_RULE_ID)
    const condition = { ...same, isDark: state.isDark }
    return JSON.stringify(
      cardSpacing.read(classes, condition) ??
        readInherited(
          cardSpacing,
          { own: classes, base: null, varying: [] },
          condition
        )?.value ??
        null
    )
  })
  return useMemo(() => {
    const spacing = text === null ? null : JSON.parse(text)
    return isCustom(spacing) ? null : (spacing as Length | null)
  }, [text])
}
