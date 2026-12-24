import type { DesignSystem } from "@/domain/design-schema"

type Rules = DesignSystem["rules"]

/** The rules of one component in each of the edited designs. */
export interface ComponentEdits {
  /** Another look for each rule, in every state that it has. */
  readonly edited: Rules
  /** Rules, or classes in one rule, that set the same property. */
  readonly overlapping: Rules
  /** Classes that meet those in the component's own source. */
  readonly conflicting: Rules
}
