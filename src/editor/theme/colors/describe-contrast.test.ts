import { expect, it } from "vitest"
import { CONTRAST_PAIRS } from "@/domain/color/contrast-pairs"
import type { ContrastWarning } from "@/domain/color/contrast-warnings"
import { NEEDED, formatRatio, summaryOf } from "./describe-contrast"

it("rounds a ratio down, so 4.499 is not enough", () => {
  expect(formatRatio(4.499)).toBe("4.49:1")
  expect(formatRatio(1)).toBe("1:1")
  expect(NEEDED).toBe("4.5:1")
})

it("says how many texts are hard to read, and in which mode", () => {
  const [pair] = CONTRAST_PAIRS
  if (!pair) throw new Error("There are no pairs.")
  const warning = (scheme: "light" | "dark"): ContrastWarning => ({
    scheme,
    text: pair.text,
    worst: { pair, ratio: 2, causes: [pair.text] },
    others: [],
  })

  expect(summaryOf([])).toBeNull()
  expect(summaryOf([warning("dark")])).toBe("Hard to read: 1 in dark")
  expect(summaryOf([warning("dark"), warning("light"), warning("dark")])).toBe(
    "Hard to read: 1 in light, 2 in dark"
  )
})
