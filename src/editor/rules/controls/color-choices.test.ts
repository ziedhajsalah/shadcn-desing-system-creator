import { describe, expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { COLOR_CHOICES, colorChoice, matchesColor } from "./color-choices"

const all = COLOR_CHOICES.flatMap(({ items }) => items)
const find = (query: string) =>
  all.filter((choice) => matchesColor(choice, query)).map(({ id }) => id)

describe("COLOR_CHOICES", () => {
  it("has every theme colour, black, white and no colour, once", () => {
    const ids = all.map(({ id }) => id)

    expect(ids).toHaveLength(COLOR_TOKEN_IDS.length + 3)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(expect.arrayContaining([...COLOR_TOKEN_IDS]))
  })
})

describe("matchesColor", () => {
  it("finds a colour by its name for people", () => {
    expect(find("muted")).toEqual(["muted", "muted-foreground"])
    expect(find("dialogs text")).toEqual(["popover-foreground"])
  })

  it("finds a colour by its variable", () => {
    expect(find("primary-fore")).toEqual([
      "primary-foreground",
      "sidebar-primary-foreground",
    ])
  })
})

describe("colorChoice", () => {
  it("knows the name of a colour", () => {
    expect(colorChoice("primary").label).toBe("Main colour")
  })
})
