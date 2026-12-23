import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { compileCss } from "@/preview/compiler/compile-css"
import { splitClassList } from "./class-list"
import type { ClassList } from "./class-list"
import { parseClassName } from "./class-name"
import { inDark } from "./property-adapter"
import type { PropertyAdapter, StateCondition } from "./property-adapter"
import { PROPERTIES } from "./property-groups"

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

    it("goes back to the start without a trace", () => {
      for (const [classes, state] of RULE_CASES) {
        for (const value of [...samples, null]) {
          const written = write(classes, state, value)
          const back = write(written, state, read(classes, state))

          expect(read(back, state)).toEqual(read(classes, state))
          // The editor compares the text with the start to see what is edited.
          if (value !== null) expect(back).toBe(classes)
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
          // A removed height leaves the width of `size-8` as a new class.
          expect(kept.filter((text) => others.includes(text))).toEqual(others)
        }
      }
    })

    it("changes no other state", () => {
      for (const [classes, state] of CASES) {
        const others = [...findStates(classes), inDark(state)].filter(
          (other) => keyOf(other) !== keyOf(state)
        )

        for (const value of [...samples, null]) {
          const written = write(classes, state, value)
          for (const other of others) {
            expect(read(written, other)).toEqual(read(classes, other))
          }
        }
      }
    })

    it("changes no other property", () => {
      const others = PROPERTIES.filter(({ id }) => id !== property.id)

      for (const [classes, state] of CASES) {
        for (const value of [...samples, null]) {
          const written = write(classes, state, value)
          for (const other of others) {
            expect(other.read(written, state)).toEqual(
              other.read(classes, state)
            )
          }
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

/** Classes that people type, and that no control understands. */
const TYPED = [
  "",
  "  h-8  !px-2\n  h-9!  unknown  ",
  "size-8! h-9 p-4 pr-6 w-10 gap-x-2 -mt-2",
  "dark:hover:!rounded-t-xl hover:dark:border-t rounded-[min(var(--radius-md),10px)]",
  "[&_svg:not([class*='size-'])]:size-4 [&_a[href='x:y']]:h-4 h-(--x) px-[calc(1rem-1px)]",
  "border border-x-2 border-input border-dashed border-[length:var(--b)] h-foo rounded-5xl",
]

const RULES = currentCatalog.styles.flatMap(({ rules }) => Object.values(rules))

const RULE_CASES = RULES.flatMap(withStates)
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
