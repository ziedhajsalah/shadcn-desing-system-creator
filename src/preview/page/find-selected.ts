import type { PreviewSelection } from "@/preview/protocol"
import { shownStateOf } from "./samples/layout/shown-state"

/**
 * The elements to mark after something was selected: all that have the rule, or
 * only the ones that show the selected state. When only the state is another one
 * and nothing shows it, there is nothing new to point at.
 */
export function findSelected(
  page: Document,
  { ruleId, stateId }: PreviewSelection,
  previous: PreviewSelection | null
): ReadonlyArray<Element> {
  if (ruleId === null) return []
  const elements = [...page.querySelectorAll(`.${ruleId}`)]
  if (stateId !== "default") {
    const showing = elements.filter(
      (element) => shownStateOf(element) === stateId
    )
    if (showing.length > 0) return showing
  }
  const isSamePart = previous?.ruleId === ruleId
  return isSamePart && previous.stateId !== stateId ? [] : elements
}
