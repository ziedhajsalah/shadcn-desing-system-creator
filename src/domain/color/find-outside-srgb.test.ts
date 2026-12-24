import { expect, it } from "vitest"
import { testCatalog } from "@/domain/test-catalog"
import { findOutsideSrgb } from "./find-outside-srgb"

const { light, dark } = testCatalog.styles[0]!.tokens
const VIVID = "oklch(0.7 0.35 150)"

it("finds the colours that are outside sRGB in light or in dark", () => {
  expect(
    findOutsideSrgb({
      light: { ...light, ring: VIVID, border: "nonsense" },
      dark: { ...dark, ring: VIVID, primary: VIVID },
    })
  ).toEqual(["primary", "ring"])
})

it("finds none in a theme of ordinary colours", () => {
  // Tailwind's red is a little outside, by less than anyone sees.
  const destructive = "oklch(0.577 0.245 27.325)"
  expect(findOutsideSrgb({ light: { ...light, destructive }, dark })).toEqual(
    []
  )
})
