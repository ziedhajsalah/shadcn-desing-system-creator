import { expect, it } from "vitest"
import { loadModifierOrder } from "./modifier-order"

const groupByModifiers = await loadModifierOrder()

it("puts classes with the same modifiers together, in Tailwind's order", () => {
  const groups = groupByModifiers([
    "dark:bg-input",
    "md:h-9",
    "h-8",
    "dark:hover:bg-input",
    "hover:h-9",
    "focus-visible:h-9",
    "hover:dark:bg-muted",
    "px-2",
  ])

  expect(groups.map((group) => [...group])).toEqual([
    ["h-8", "px-2"],
    ["hover:h-9"],
    ["focus-visible:h-9"],
    ["md:h-9"],
    ["dark:bg-input"],
    ["dark:hover:bg-input", "hover:dark:bg-muted"],
  ])
})

it("knows the modifiers that shadcn adds to Tailwind", () => {
  const groups = groupByModifiers(["data-open:h-9", "h-8", "data-closed:h-9"])

  expect(groups).toHaveLength(3)
  expect([...(groups[0] ?? [])]).toEqual(["h-8"])
})

it("keeps a class that Tailwind does not know, which the compile reports", () => {
  expect(groupByModifiers(["hoover:h-8", "foo"])).toEqual([
    new Set(["hoover:h-8", "foo"]),
  ])
})
