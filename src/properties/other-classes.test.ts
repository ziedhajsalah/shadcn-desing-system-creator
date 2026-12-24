import { describe, expect, it } from "vitest"
import { splitClassList } from "./class-list"
import { readOtherClasses, writeOtherClasses } from "./other-classes"
import { statesOf } from "./states"
import { TEST_RULES } from "./test-rules"

const PARTS = TEST_RULES.map(
  ({ ruleId, classes }) => [classes, statesOf(ruleId)] as const
)
const BUTTON = statesOf("cn-button")

describe("readOtherClasses", () => {
  it.each([
    [
      "what depends on a child",
      "h-8 px-2.5 has-data-[icon=inline-end]:pr-2",
      "has-data-[icon=inline-end]:pr-2",
    ],
    ["unknown classes", "h-8 foo  -mt-2", "foo -mt-2"],
    ["a value that no control can show", "h-fit px-2", "h-fit"],
    ["a class that has no effect", "h-8 h-9", "h-8"],
    ["a width, but not the size of a square", "size-8 w-10", "w-10"],
    // The width of this one is still `size-8`.
    ["a class that also does something else", "size-8 h-9", "size-8"],
    [
      "a state that the part cannot be in",
      "data-checked:h-8",
      "data-checked:h-8",
    ],
    ["nothing else", "h-8 hover:h-9 dark:h-7 dark:aria-expanded:h-6", ""],
  ])("lists %s", (_, classes, others) => {
    expect(readOtherClasses(classes, BUTTON)).toBe(others)
  })
})

describe("writeOtherClasses", () => {
  it.each([
    ["adds a class", "foo h-8 bar", "foo bar baz", "foo h-8 bar baz"],
    ["adds the first one", "h-8", "foo", "h-8 foo"],
    ["removes a class", "foo h-8 bar", "bar", "h-8 bar"],
    ["removes all of them", "foo h-8  bar ", "", "h-8 "],
    ["changes a class", "foo h-8 bar", "foo ba", "foo h-8 ba"],
    ["keeps the new order", "foo h-8 bar", "bar foo", "h-8 bar foo"],
    ["keeps what is there twice", "foo foo", "foo", "foo"],
    // The control shows the new class now.
    [
      "replaces what a control shows",
      "foo h-8 px-2",
      "foo h-9",
      "foo px-2 h-9",
    ],
    [
      "replaces it in its state only",
      "h-8 hover:h-8",
      "hover:h-9",
      "h-8 hover:h-9",
    ],
    ["replaces two at once", "px-2 py-1 foo", "foo p-4", "foo p-4"],
    // Now no control can show either of them, so both are in the field.
    ["adds a side", "foo px-2", "foo pr-4", "foo px-2 pr-4"],
    ["gives a square its own width", "size-8", "w-10", "size-8 w-10"],
  ])("%s", (_, classes, typed, written) => {
    expect(writeOtherClasses(classes, BUTTON, typed)).toBe(written)
  })

  it("changes nothing when the same is written back", () => {
    for (const [classes, states] of PARTS) {
      for (const text of [classes, `  ${classes.replaceAll(" ", "\n ")} `]) {
        const others = readOtherClasses(text, states)
        expect(writeOtherClasses(text, states, others)).toBe(text)
      }
    }
  })

  it("loses no class, in the field or outside", () => {
    for (const [classes, states] of PARTS) {
      const others = splitClassList(readOtherClasses(classes, states))
      const shown = splitClassList(writeOtherClasses(classes, states, ""))

      expect([...shown, ...others].sort()).toEqual(
        [...splitClassList(classes)].sort()
      )

      const typed = ["foo", ...others.slice(1), "bar"]
      const written = writeOtherClasses(classes, states, typed.join(" "))
      expect([...splitClassList(written)].sort()).toEqual(
        [...shown, ...typed].sort()
      )
      // One can leave the field, because a control can show it now that the first
      // one is gone. So Sera's input goes from `border-transparent border-b-input`
      // to a line below it with a colour.
      const field = splitClassList(readOtherClasses(written, states))
      const left = typed.filter((name) => !field.includes(name))
      expect(left).toEqual(
        others[0] === "border-transparent" ? ["border-b-input"] : []
      )
      expect(typed).toEqual(expect.arrayContaining([...field]))
    }
  })
})
