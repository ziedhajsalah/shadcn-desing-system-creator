import type { StateId } from "@/domain/catalog"

export const STATE_LABELS: Readonly<Record<StateId, string>> = {
  default: "Default",
  hover: "Hover",
  focus: "Focus",
  disabled: "Disabled",
  invalid: "Invalid",
  open: "Open",
  selected: "Selected",
  small: "Small (sm)",
}

/** What the states of a part are for people. A card only has sizes. */
export function describeStates(
  states: ReadonlyArray<{ readonly id: StateId }>
): "State" | "Size" {
  return states.every(({ id }) => id === "default" || id === "small")
    ? "Size"
    : "State"
}
