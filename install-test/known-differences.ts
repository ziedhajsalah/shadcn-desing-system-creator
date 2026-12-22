import type { RuleId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { addTo, unedited } from "./designs"

/** An edit that looks different in the preview and in an installed project. */
export interface KnownDifference {
  readonly ruleId: RuleId
  /** Added to the rule. */
  readonly classes: string
  /** What differs, and in which samples. */
  readonly property: string
  readonly isIn: (sample: string) => boolean
}

/**
 * Button has classes of its own that are in no rule, such as `justify-center`.
 * On the preview page they are utilities, which beat every rule. In an installed
 * Button, `cn` removes them when a variant or a size sets the same property, and
 * a class with a modifier beats them from any rule.
 *
 * The visual controls do not write such classes. They can only come from the
 * "Other classes" field.
 *
 * Not here because it is rarer still: a property in brackets, such as
 * `[height:40px]`, against `h-9` in a later rule. `cn` keeps both, and Tailwind's
 * order decides in an installed Button.
 */
export const knownDifferences: ReadonlyArray<KnownDifference> = [
  {
    ruleId: "cn-button-size-lg",
    classes: "justify-start",
    property: "justify-content",
    isIn: (sample) => sample.endsWith("/lg"),
  },
  {
    ruleId: "cn-button-size-sm",
    classes: "whitespace-normal",
    property: "text-wrap-mode",
    isIn: (sample) => sample.endsWith("/sm"),
  },
  {
    ruleId: "cn-button-variant-ghost",
    classes: "transition-colors",
    property: "transition-property",
    isIn: (sample) => sample.startsWith("button/ghost/"),
  },
  {
    ruleId: "cn-button",
    classes: "focus-visible:outline-solid",
    property: "outline-style",
    isIn: () => true,
  },
]

export const withKnownDifferences: DesignSystem = {
  ...unedited,
  name: "Known differences",
  rules: Object.fromEntries(
    knownDifferences.map(({ ruleId, classes }) => [
      ruleId,
      addTo(ruleId, classes),
    ])
  ),
}
