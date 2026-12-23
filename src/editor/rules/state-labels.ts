import type { StateId } from "@/domain/catalog"

export const STATE_LABELS: Readonly<Record<StateId, string>> = {
  default: "Default",
  hover: "Hover",
  focus: "Focus",
  disabled: "Disabled",
  invalid: "Invalid",
  open: "Open",
  selected: "Selected",
}
