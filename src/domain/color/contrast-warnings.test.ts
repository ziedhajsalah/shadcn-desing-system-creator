import { describe, expect, it } from "vitest"
import type { ColorTokenId } from "@/domain/catalog"
import { startingStyle } from "@/domain/starting-style"
import { testCatalog } from "@/domain/test-catalog"
import { findContrastWarnings } from "./contrast-warnings"
import type { ContrastWarning } from "./contrast-warnings"

const { tokens } = startingStyle(
  { catalogVersion: testCatalog.version, style: "nova" },
  testCatalog
)

type Colors = Readonly<Record<ColorTokenId, string>>

/** Everything that is not a background. */
const TEXTS = Object.keys(tokens.light).filter(
  (id) => id.endsWith("foreground") || id === "destructive" || id === "primary"
)

function twoColors(text: string, background: string): Colors {
  return {
    ...tokens.light,
    ...Object.fromEntries(
      Object.keys(tokens.light).map((id) => [id, background])
    ),
    ...Object.fromEntries(TEXTS.map((id) => [id, text])),
    "primary-foreground": background,
  }
}

/** Easy to read, except for the grey text on grey in light mode. */
const start = {
  light: {
    ...twoColors("#000", "#fff"),
    "muted-foreground": "#737373",
    muted: "#f5f5f5",
  },
  dark: twoColors("#fff", "#000"),
}
const GREY_ON_GREY = "light: muted-foreground on muted"

function warningsAfter(edits: {
  readonly light?: Partial<Colors>
  readonly dark?: Partial<Colors>
}) {
  return findContrastWarnings(
    {
      light: { ...start.light, ...edits.light },
      dark: { ...start.dark, ...edits.dark },
    },
    start,
    "nova"
  )
}

/** The names of the person's own warnings and of those from the start. */
function namesAfter(edits: Parameters<typeof warningsAfter>[0]) {
  const { own, fromStart } = warningsAfter(edits)
  return { own: own.map(nameOf), fromStart: fromStart.map(nameOf) }
}

function nameOf({ scheme, text, worst }: ContrastWarning): string {
  return `${scheme}: ${text} on ${worst.pair.background}`
}

it("does not blame the person for the starting style", () => {
  expect(warningsAfter({}).fromStart[0]).not.toHaveProperty("startRatio")
  const untouched = { own: [], fromStart: [GREY_ON_GREY] }
  expect(namesAfter({})).toEqual(untouched)
  expect(namesAfter({ light: { ring: "#eee" } })).toEqual(untouched)
  // The same variable in the other mode is another colour.
  expect(namesAfter({ dark: { muted: "#111" } })).toEqual(untouched)
})

describe("a colour that the person changed", () => {
  it("gives warnings for the mode it was changed in", () => {
    const yellow = { primary: "#fde047" }
    expect(namesAfter({ light: yellow }).own).toEqual([
      "light: primary on background",
      "light: primary-foreground on primary",
    ])
    expect(namesAfter({ dark: yellow }).own).toEqual([])
    expect(namesAfter({ dark: { secondary: "#eee" } }).own).toEqual([
      "dark: secondary-foreground on secondary",
    ])
  })

  it("can be the text, the background, or what shows through it", () => {
    expect(namesAfter({ light: { "accent-foreground": "#ccc" } }).own).toEqual([
      "light: accent-foreground on accent",
    ])
    expect(namesAfter({ light: { "sidebar-accent": "#333" } }).own).toEqual([
      "light: sidebar-accent-foreground on sidebar-accent",
    ])
    // The tint of a destructive button lets the card show through.
    expect(namesAfter({ light: { card: "#555" } }).own).toContain(
      "light: destructive on destructive"
    )
  })

  it("takes over a warning from the start, and remembers its ratio", () => {
    const { own, fromStart } = warningsAfter({
      light: { "muted-foreground": "#757575" },
    })
    expect(own.map(nameOf)).toEqual([GREY_ON_GREY])
    expect(fromStart).toEqual([])
    expect(own[0]?.worst.ratio).toBeCloseTo(4.23, 1)
    expect(own[0]?.startRatio).toBeCloseTo(4.35, 1)

    expect(namesAfter({ light: { "muted-foreground": "#444" } })).toEqual({
      own: [],
      fromStart: [],
    })
  })
})

it("gives one warning for a text, however many backgrounds it is on", () => {
  const { own } = warningsAfter({ light: { foreground: "#999" } })
  expect(own.map(nameOf)).toEqual(["light: foreground on muted"])

  const [warning] = own
  const others = warning?.others.map(({ pair }) => pair.background)
  expect(new Set(others)).toEqual(
    new Set(["background", "card", "popover", "muted"])
  )
  // The faded text of an inactive tab, which was easy to read before.
  expect(warning?.worst.pair.textOpacity).toBe(0.6)
  expect(warning?.startRatio).toBeUndefined()
})
