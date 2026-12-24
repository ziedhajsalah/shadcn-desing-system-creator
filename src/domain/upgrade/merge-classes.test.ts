import { twMerge } from "cn"
import { describe, expect, it } from "vitest"
import { mergeClasses } from "./merge-classes"

const START = "h-8 gap-1.5 px-2.5 hover:bg-muted"

describe("mergeClasses", () => {
  it.each([
    [
      "takes what only shadcn changed",
      "h-8 gap-1.5 px-2.5 hover:bg-muted shadow-md",
      "h-9 gap-2 px-2.5 hover:bg-muted",
      "h-9 gap-2 px-2.5 hover:bg-muted shadow-md",
    ],
    [
      "keeps what the person changed",
      "h-10 gap-1.5 px-2.5 hover:bg-muted",
      "h-9 gap-2 px-2.5 hover:bg-muted",
      "h-10 gap-2 px-2.5 hover:bg-muted",
    ],
    [
      "keeps away what the person removed",
      "h-8 px-2.5 hover:bg-muted",
      "h-9 gap-1.5 px-2.5 hover:bg-muted",
      "h-9 px-2.5 hover:bg-muted",
    ],
    [
      "keeps away what shadcn has in place of what the person removed",
      "gap-1.5 px-2.5",
      "h-9 gap-1.5 px-2.5 hover:bg-accent",
      "gap-1.5 px-2.5",
    ],
    [
      "removes what shadcn removed",
      "h-8 gap-1.5 px-2.5 hover:bg-muted shadow-md",
      "h-8 px-2.5",
      "h-8 px-2.5 shadow-md",
    ],
    [
      "adds what is new, also in other states of the same property",
      "h-10 gap-1.5 px-2.5 hover:bg-muted",
      "h-8 gap-1.5 px-2.5 hover:bg-muted sm:h-9 underline",
      "h-10 gap-1.5 px-2.5 hover:bg-muted sm:h-9 underline",
    ],
    [
      "gives the new rule when both made the same change",
      "h-9 gap-1.5 px-2.5 hover:bg-muted",
      "hover:bg-muted h-9 gap-1.5 px-2.5",
      "hover:bg-muted h-9 gap-1.5 px-2.5",
    ],
    [
      "gives the person's side when shadcn now sets more with one class",
      "h-8 gap-1.5 px-4 hover:bg-muted",
      "p-3 h-8 gap-1.5 hover:bg-muted",
      "p-3 h-8 gap-1.5 px-4 hover:bg-muted",
    ],
    [
      "leaves out a new class that the person's own one replaces",
      "h-8 gap-1.5 px-2.5 hover:bg-muted shadow-md",
      "h-8 gap-1.5 px-2.5 hover:bg-muted shadow-lg",
      "h-8 gap-1.5 px-2.5 hover:bg-muted shadow-md",
    ],
    ["leaves a rule without classes empty", "", "h-9 gap-2 px-3", ""],
  ])("%s", (_, own, next, expected) => {
    expect(mergeClasses({ start: START, own, next })).toBe(expected)
  })

  it("lets the person's class win when it was in front of shadcn's new one", () => {
    const merged = mergeClasses({
      start: "h-8 px-2.5",
      own: "px-4 h-8",
      next: "h-8 p-3",
    })

    expect(merged).toBe("h-8 p-3 px-4")
    expect(twMerge(merged)).toContain("px-4")
  })

  it("keeps the order of two classes of the person", () => {
    expect(
      mergeClasses({
        start: "h-8",
        own: "shadow-md h-8 underline",
        next: "h-9",
      })
    ).toBe("shadow-md underline h-9")
  })

  it("keeps a side that is left when the person removed only one", () => {
    expect(
      mergeClasses({ start: "px-2.5 py-2", own: "py-2", next: "p-3" })
    ).toBe("p-3")
  })
})
