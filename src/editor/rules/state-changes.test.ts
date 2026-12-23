import { describe, expect, it } from "vitest"
import { statesOf } from "@/properties/states"
import { isStateChanged } from "./state-changes"

const states = statesOf("cn-button")

describe("isStateChanged", () => {
  it.each([
    ["the default state", "h-8 hover:h-9", "h-11 hover:h-9", ["default"]],
    ["another state", "h-8 hover:h-9", "h-8 hover:h-11", ["hover"]],
    ["dark mode", "h-8 dark:h-9", "h-8 dark:h-11", ["default"]],
    ["nothing", "h-8", "h-8", []],
    ["what no control shows", "h-8", "h-8 underline", []],
  ])("knows a change of %s", (_, start, classes, changed) => {
    const ids = states
      .filter((state) => isStateChanged(classes, start, state))
      .map(({ id }) => id)

    expect(ids).toEqual(changed)
  })
})
