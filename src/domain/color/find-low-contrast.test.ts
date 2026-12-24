import { describe, expect, it } from "vitest"
import type { ColorTokenId } from "@/domain/catalog"
import { startingStyle } from "@/domain/starting-style"
import { testCatalog } from "@/domain/test-catalog"
import { findLowContrast } from "./find-low-contrast"

const { tokens } = startingStyle(
  { catalogVersion: testCatalog.version, style: "nova" },
  testCatalog
)

type Colors = Readonly<Record<ColorTokenId, string>>

const TEXTS = [
  "foreground",
  "card-foreground",
  "popover-foreground",
  "primary-foreground",
  "secondary-foreground",
  "muted-foreground",
  "accent-foreground",
  "destructive",
  "primary",
  "sidebar-foreground",
  "sidebar-primary-foreground",
  "sidebar-accent-foreground",
] as const

/** Black text on white everywhere, and white on the main button. */
const readable: Colors = {
  ...tokens.light,
  ...Object.fromEntries(TEXTS.map((id) => [id, "#000"])),
  "primary-foreground": "#fff",
}

/** Every problem in light mode, such as "primary on card". */
function problemsOf(
  change: Partial<Colors>,
  scheme: "light" | "dark",
  styleId = "nova"
) {
  const colors = { ...readable, ...change }
  const found = findLowContrast(
    { light: readable, dark: readable, [scheme]: colors },
    styleId
  )
  return found[scheme].map(({ pair, ratio, causes }) => ({
    pair,
    name: `${pair.text} on ${pair.background}`,
    ratio,
    causes,
  }))
}

function namesOf(change: Partial<Colors>, scheme: "light" | "dark" = "light") {
  return problemsOf(change, scheme).map(({ name }) => name)
}

it("finds nothing in a readable theme", () => {
  const { light, dark } = findLowContrast(
    { light: readable, dark: readable },
    "nova"
  )
  expect(light).toEqual([])
  expect(dark).toEqual([])
})

it("looks at light and dark on their own", () => {
  const faint = { ...readable, "card-foreground": "#ccc" }
  const { light, dark } = findLowContrast(
    { light: readable, dark: faint },
    "nova"
  )
  expect(light).toEqual([])
  expect(dark.map(({ pair }) => pair.text)).toContain("card-foreground")
})

it("passes 4.54 and reports 4.48, which rounds to 4.5", () => {
  expect(namesOf({ "accent-foreground": "#767676" })).toEqual([])
  const [problem] = problemsOf({ "accent-foreground": "#777777" }, "light")
  expect(problem?.name).toBe("accent-foreground on accent")
  expect(problem?.ratio).toBeCloseTo(4.478, 3)
})

it("checks muted text on everything it sits on", () => {
  expect(namesOf({ "muted-foreground": "#aaa" })).toEqual([
    "muted-foreground on background",
    "muted-foreground on card",
    "muted-foreground on popover",
    "muted-foreground on muted",
  ])
})

it("checks destructive text on a light tint of itself", () => {
  // Fine on white, but not on white with 10% of this red.
  const problems = problemsOf({ destructive: "#e00000" }, "light")
  expect(problems.map(({ name }) => name)).toEqual([
    "destructive on destructive",
  ])
  // The tint is 20% in dark mode.
  const [dark] = problemsOf({ destructive: "#e00000" }, "dark")
  expect(dark?.ratio).toBeLessThan(problems[0]?.ratio ?? 0)
})

describe("a see-through background", () => {
  it("is as readable as on the worst thing behind it", () => {
    const [onCard] = problemsOf(
      { destructive: "#c00000", card: "#999", "card-foreground": "#000" },
      "light"
    ).filter(({ name }) => name === "destructive on destructive")
    expect(onCard?.causes).toEqual(["destructive", "card"])
  })

  it("shows the page behind a translucent card", () => {
    const glass = { card: "rgb(255 255 255 / 5%)", background: "#000" }
    const [problem] = problemsOf(glass, "light").filter(
      ({ name }) => name === "card-foreground on card"
    )
    expect(problem?.ratio).toBeLessThan(1.5)
    expect(problem?.causes).toEqual(["card-foreground", "card", "background"])
  })
})

it("checks a pair only in the styles that have it", () => {
  // In light mode, Luma's fields have a background and Nova's do not.
  const change = { input: "#000", foreground: "#444" }
  const fieldsOf = (styleId: string) =>
    problemsOf(change, "light", styleId).map(({ pair }) => pair.background)

  expect(fieldsOf("nova")).not.toContain("input")
  expect(fieldsOf("luma")).toContain("input")
})

it("names only the variables that decide the ratio", () => {
  const [problem] = problemsOf({ "accent-foreground": "#ccc" }, "light")
  expect(problem?.causes).toEqual(["accent-foreground", "accent"])
})

it("does not look at colours that are never behind text", () => {
  const faint = { border: "#fff", ring: "#fff", "chart-1": "#fff" }
  expect(namesOf(faint, "light")).toEqual([])
  expect(namesOf(faint, "dark")).toEqual([])
})

it("leaves out a colour that cannot be read", () => {
  expect(namesOf({ accent: "url(x)", "secondary-foreground": "#fff" })).toEqual(
    ["secondary-foreground on secondary"]
  )
})
