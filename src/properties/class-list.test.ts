import { describe, expect, it } from "vitest"
import { editClassList, splitClassList } from "./class-list"

const CLASSES = "  h-8\n px-2   text-sm "

describe("splitClassList", () => {
  it.each([
    [CLASSES, ["h-8", "px-2", "text-sm"]],
    ["", []],
    [" ", []],
  ])("splits %j at any space", (classes, names) => {
    expect(splitClassList(classes)).toEqual(names)
  })
})

describe("editClassList", () => {
  it.each<[string, Array<[number, string]>, string | undefined, string]>([
    ["nothing", [], undefined, CLASSES],
    ["a class", [[1, "px-4"]], undefined, "  h-8\n px-4   text-sm "],
    ["a class away", [[1, ""]], undefined, "  h-8   text-sm "],
    ["the first class away", [[0, ""]], undefined, "  px-2   text-sm "],
    ["a class to the end", [], "gap-2", "  h-8\n px-2   text-sm gap-2"],
  ])("changes only %s", (_, changes, added, result) => {
    expect(editClassList(CLASSES, { changes: new Map(changes), added })).toBe(
      result
    )
  })

  it("puts a space before a new class only if it needs one", () => {
    const changes = new Map<number, string>()

    expect(editClassList("", { changes, added: "h-8" })).toBe("h-8")
    expect(editClassList("p-2", { changes, added: "h-8" })).toBe("p-2 h-8")
  })
})
