import { describe, expect, it } from "vitest"
import { readClassList } from "@/domain/classes/read-class-list"
import { ok } from "@/domain/result"
import { compileCss } from "@/preview/compiler/compile-css"
import { splitClassList } from "./class-list"
import type { ClassList } from "./class-list"
import { parseClassName } from "./class-name"
import { inDark } from "./property-adapter"
import type { PropertyAdapter, StateCondition } from "./property-adapter"
import { PROPERTIES } from "./property-groups"
import { statesOf } from "./states"
import { TEST_RULES } from "./test-rules"

/**
 * What every property has to do, for each class list of the catalog and in each
 * state found there. The samples are values that its control can write.
 */
export function describeProperty<TValue>(
  property: PropertyAdapter<TValue>,
  samples: ReadonlyArray<TValue>
) {
  const { read, write, findShown } = property

  describe(`${property.label}, as every property,`, () => {
    it("is found in the catalog", () => {
      const values = CASES.map(([classes, state]) => read(classes, state))

      expect(values.some((value) => value !== null)).toBe(true)
    })

    it("changes nothing when a value is written back", () => {
      for (const [classes, state] of CASES) {
        expect(write(classes, state, read(classes, state))).toBe(classes)
      }
    })

    it("reads what was written", () => {
      for (const [classes, state] of CASES) {
        for (const value of samples) {
          const written = write(classes, state, value)

          expect(read(written, state), written).toEqual(value)
          expect(write(written, state, value)).toBe(written)
        }
      }
    })

    it("writes classes that Tailwind knows", async () => {
      const rules = Object.fromEntries(
        samples.map((value, index) => [
          `cn-${index}`,
          write("", { modifiers: [], optional: [], isDark: false }, value),
        ])
      )

      expect(await compileCss({ tokens: {}, rules })).toMatchObject({
        ok: true,
      })
    })

    // A design with any other class could not be opened or installed again.
    it("writes classes that a design can contain", () => {
      for (const [classes, state] of CASES) {
        for (const value of [...samples, null]) {
          const written = write(classes, state, value)
          const spaced = splitClassList(written).join(" ")
          expect(readClassList(written)).toEqual(ok(spaced))
        }
      }
    })

    it("goes back to the start without a trace", () => {
      for (const [classes, state] of RULE_CASES) {
        for (const value of [...samples, null]) {
          const written = write(classes, state, value)
          const back = write(written, state, read(classes, state))

          expect(read(back, state)).toEqual(read(classes, state))
          // The editor compares the text with the start to see what is edited.
          if (value !== null) expect(respell(back)).toBe(respell(classes))
        }
      }
    })

    it("reads nothing once the value is removed", () => {
      for (const [classes, state] of CASES) {
        const written = write(classes, state, null)

        expect(read(written, state), written).toBeNull()
        expect(write(written, state, null)).toBe(written)
      }
    })

    it("keeps every class that is not about it", () => {
      for (const [classes, state] of CASES) {
        const others = splitClassList(classes).filter(
          (text) => read(text, state) === null
        )

        for (const value of [...samples, null]) {
          const written = splitClassList(write(classes, state, value))
          const kept = written.filter((text) => read(text, state) === null)
          // A removed `px` leaves the rest of `p-4` as a new class.
          expect(kept.filter((text) => others.includes(text))).toEqual(others)
        }
      }
    })

    it("changes no other state", () => {
      for (const [classes, state] of CASES) {
        const others = [...findStates(classes), inDark(state)].filter(
          (other) => keyOf(other) !== keyOf(state)
        )
        const readOthers = (list: ClassList) =>
          others.map((other) => read(list, other))
        const start = readOthers(classes)

        for (const value of [...samples, null]) {
          expect(readOthers(write(classes, state, value))).toEqual(start)
        }
      }
    })

    it("works in every state of a part, in light and in dark mode", () => {
      for (const [classes, states] of PARTS) {
        for (const state of states) {
          const readAll = (list: ClassList) =>
            states.map((other) => read(list, other))
          const start = readAll(classes)

          for (const value of [...samples, null]) {
            const written = write(classes, state, value)
            expect(readAll(written), written).toEqual(
              states.map((other, index) =>
                other === state ? value : start[index]
              )
            )
          }
        }
      }
    })

    it("changes no other property", () => {
      const others = PROPERTIES.filter(({ id }) => id !== property.id)

      for (const [classes, state] of CASES) {
        const readOthers = (list: ClassList) =>
          others.map((other) => other.read(list, state))
        const start = readOthers(classes)

        for (const value of [...samples, null]) {
          expect(readOthers(write(classes, state, value))).toEqual(start)
        }
      }
    })

    it("shows only classes that say the same as the value", () => {
      for (const [classes, state] of CASES) {
        const names = splitClassList(classes)

        for (const place of findShown(classes, state)) {
          const className = names[place] ?? ""
          expect(read(className, state)).toEqual(read(classes, state))
        }
      }
    })
  })
}

/**
 * The same ring has two spellings in the catalog. A control writes the short one,
 * so `ring-[3px]` comes back as `ring-3`.
 */
function respell(classes: ClassList): ClassList {
  return classes.replaceAll("ring-[3px]", "ring-3")
}

/** Classes that people type, and that no control understands. */
const TYPED = [
  "",
  "  h-8  !px-2\n  h-9!  unknown  ",
  "size-8! h-9 p-4 pr-6 w-10 gap-x-2 -mt-2",
  "hover:size-8 w-10 [--card-spacing:var(--x)] hover:[--card-spacing:1rem] opacity-50! opacity-(--x)",
  "dark:hover:!rounded-t-xl hover:dark:border-t rounded-[min(var(--radius-md),10px)]",
  "[&_svg:not([class*='size-'])]:size-4 [&_a[href='x:y']]:h-4 h-(--x) px-[calc(1rem-1px)]",
  "border border-x-2 border-input border-dashed border-[length:var(--b)] h-foo rounded-5xl",
  "bg-primary/[0.8] bg-clip-padding bg-(--x) hover:bg-primary/(--x) hover:bg-none border-t-red-500 border-spacing-2",
  "leading-6 text-left text-ellipsis text-shadow-sm text-shadow-red-500 hover:text-sm/6 hover:text-inherit",
  "font-heading cn-font-heading font-[450] -tracking-wide tracking-[1px]",
  "shadow-[0_1px_red] shadow-red-500 inset-shadow-sm inset-ring ring-inset ring-offset-2 hover:shadow-xs hover:ring hover:ring-(--x)",
]

/** Every rule with the states that the panel offers for it. */
const PARTS = TEST_RULES.map(({ ruleId, classes }) => {
  const states = statesOf(ruleId)
  return [classes, [...states, ...states.map(inDark)]] as const
})

const RULE_CASES = TEST_RULES.flatMap(({ classes }) => withStates(classes))
const CASES = [...RULE_CASES, ...TYPED.flatMap(withStates)]

/** The class list with each state that it has a class for. */
function withStates(classes: ClassList) {
  return findStates(classes).map((state) => [classes, state] as const)
}

function findStates(classes: ClassList): ReadonlyArray<StateCondition> {
  const modifiers = splitClassList(classes).map(
    (text) => parseClassName(text).modifiers
  )
  const states = [[], ...modifiers].map((all) => ({
    modifiers: all.filter((modifier) => modifier !== "dark"),
    isDark: all.includes("dark"),
    optional: [],
  }))
  return [...new Map(states.map((state) => [keyOf(state), state])).values()]
}

function keyOf({ modifiers, isDark }: StateCondition): string {
  return [...modifiers].sort().join(":") + (isDark ? " in dark mode" : "")
}
