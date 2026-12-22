import { expect, test } from "@playwright/test"
import { combineStates } from "./component"
import { trackCoverage } from "./coverage"
import type { PageStyles } from "./read-styles"

test("notices what the preview never showed", () => {
  const coverage = trackCoverage({
    samples: ["a"],
    elements: { button: "button", icon: "svg" },
    states: combineStates(["default", "hover", "disabled"], {
      default: {},
      hover: {},
      disabled: {},
    }),
  })
  const atRest = stylesWith("10px")

  coverage.add("default", atRest, atRest)
  coverage.add("hover", stylesWith("20px"), atRest)
  coverage.add("disabled", atRest, atRest)

  expect(coverage.check).toThrow(
    'The preview never showed the state "disabled", the element "icon".'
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
