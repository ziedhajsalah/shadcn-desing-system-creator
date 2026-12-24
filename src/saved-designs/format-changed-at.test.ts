import { expect, it } from "vitest"
import { formatChangedAt } from "./format-changed-at"

const now = new Date(2026, 11, 22, 9, 30)

it.each([
  [new Date(2026, 11, 22, 0, 5), "00:05"],
  [new Date(2026, 11, 21, 23, 59), "21 Dec 2026"],
  [new Date(2025, 11, 22, 9, 30), "22 Dec 2025"],
])("%s", (changedAt, text) => {
  expect(formatChangedAt(changedAt, now)).toBe(text)
})
