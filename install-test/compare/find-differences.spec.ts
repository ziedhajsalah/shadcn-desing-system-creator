import { expect, test } from "@playwright/test"
import { findDifferences } from "./find-differences"
import type { PageStyles } from "./read-styles"

for (const [preview, installed, isSame] of [
  ["10px", "10px", true],
  ["10px", "11px", false],
  ["10px", "10em", false],
  ["none", "all", false],
  // What a browser and a build make of the same colour.
  ["oklab(0.675901 0.169501 / 0.5)", "oklab(0.675893 0.169477 / 0.5)", true],
  ["oklab(0.6759 0.1695 / 0.5)", "oklab(0.6779 0.1695 / 0.5)", false],
  ["1px 2px", "1px 2px 3px", false],
] as const) {
  test(`${preview} and ${installed} are ${isSame ? "" : "not "}the same`, () => {
    const { differences, compared } = findDifferences(
      stylesWith([preview]),
      stylesWith([installed])
    )

    expect(compared).toBe(1)
    expect(differences).toHaveLength(isSame ? 0 : 1)
  })
}

test("notices an element that only one page has", () => {
  expect(findDifferences(stylesWith(["10px"]), stylesWith(null))).toEqual({
    differences: [
      {
        sample: "button",
        element: "icon",
        property: "(the element itself)",
        preview: "exists",
        installed: "missing",
      },
    ],
    compared: 0,
  })
  expect(
    findDifferences(stylesWith(null), stylesWith(null)).differences
  ).toEqual([])
})

function stylesWith(values: ReadonlyArray<string> | null): PageStyles {
  return {
    properties: ["height"],
    elements: [
      { sample: "button", element: "icon", rules: [], states: [], values },
    ],
  }
}
