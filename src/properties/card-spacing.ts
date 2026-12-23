import type { RuleId } from "@/domain/catalog"
import { isCustom } from "./property-adapter"
import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { variableLengthNotation } from "./utility/length-notation"

/** The rule that has the variable. */
export const CARD_RULE_ID: RuleId = "cn-card"

/**
 * The one CSS variable for all padding and gaps of a card, so that its parts stay
 * in line. They use it as in `px-(--card-spacing)`.
 */
export const cardSpacing = createUtilityAdapter({
  id: "card-spacing",
  label: "Spacing",
  kind: "length",
  isRare: true,
  utility: "--card-spacing",
  exampleValue: "0",
  notation: variableLengthNotation,
})

/** Whether a padding or a gap is the card's spacing, on all its sides. */
export function isCardSpacing(value: unknown): boolean {
  return isCustom(value) && /^[a-z-]+-\(--card-spacing\)$/.test(value.custom)
}
