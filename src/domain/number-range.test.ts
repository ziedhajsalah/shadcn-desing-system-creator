import { expect, it } from "vitest"
import { toRange } from "@/domain/number-range"

const range = { min: 3, max: 6, step: 0.25 }

it.each([
  [4.25, 4.25],
  [4.123456, 4.12],
  [3, 3],
  [6, 6],
  [2.99, 3],
  [-5, 3],
  [6.01, 6],
  [1e9, 6],
  [Infinity, 6],
])("toRange turns %f into %f", (value, expected) => {
  expect(toRange(value, range)).toBe(expected)
})
