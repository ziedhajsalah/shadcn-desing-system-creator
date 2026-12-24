import { expect, test } from "@playwright/test"
import { listPartStates } from "./part-states"

test("finds the elements that are in each state", () => {
  const states = listPartStates([
    "cn-button",
    "cn-button-variant-outline",
    "cn-card-title",
    "cn-select-trigger-icon",
  ])

  expect(states.map(({ selector }) => selector)).toEqual([
    ".cn-button:hover",
    ".cn-button:focus-visible",
    ".cn-button:disabled",
    `.cn-button[aria-invalid="true"]`,
    `.cn-button[aria-expanded="true"]`,
    `.cn-card-title:is(.group\\/card[data-size="sm"] *)`,
    ".cn-select-trigger-icon[data-popup-open]",
  ])
})
