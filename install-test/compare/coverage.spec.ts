import { expect, test } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { unedited } from "../designs"
import { combineStates } from "./component"
import { trackCoverage } from "./coverage"
import type { PageStyles } from "./read-styles"

const design: DesignSystem = {
  ...unedited,
  rules: { "cn-button": "h-8 hover:h-9 disabled:h-10" },
}

test("notices what the preview never showed", () => {
  const coverage = trackCoverage(
    {
      name: "Button",
      samples: ["a"],
      elements: { button: "button", icon: "svg" },
      stateful: { selector: "button", ruleIds: ["cn-button"] },
      states: combineStates(["default", "hover", "disabled", "open"], {
        default: {},
        hover: { pseudoClasses: ["hover"] },
        disabled: { attributes: { disabled: "" } },
        // The design has no class for it, so it cannot change anything.
        open: { attributes: { "aria-expanded": "true" } },
      }),
    },
    design
  )
  const atRest = stylesWith("10px")

  coverage.add("default", atRest, atRest)
  coverage.add("hover", stylesWith("20px"), atRest)
  coverage.add("disabled", atRest, atRest)

  expect(coverage.check).toThrow(
    'The preview never showed the state "disabled", the state "hover + open", the element "icon".'
  )
})

function stylesWith(height: string): PageStyles {
  return {
    properties: ["height"],
    elements: [
      { sample: "a", element: "button", values: [height] },
      { sample: "a", element: "icon", values: null },
    ],
  }
}
