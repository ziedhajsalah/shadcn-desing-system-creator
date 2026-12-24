import { describe, expect, it } from "vitest"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { createFontSwitch } from "./font-switch"

const GEIST = "'Geist Variable', sans-serif"
const INTER = "'Inter Variable', sans-serif"
const LORA = "'Lora Variable', serif"

describe("createFontSwitch", () => {
  it("shows the first fonts at once, and starts to load them", () => {
    const { switchFonts, shown, requested } = createPage()
    switchFonts([
      ["--font-sans", GEIST],
      ["--font-heading", LORA],
    ])

    expect(shown("--font-sans")).toBe(GEIST)
    expect(shown("--font-heading")).toBe(LORA)
    expect(requested()).toEqual([`1em ${GEIST}`, `1em ${LORA}`])
  })

  it("keeps the old font until the new one has loaded", async () => {
    const { switchFonts, shown, finish } = createPage()
    switchFonts([["--font-sans", GEIST]])
    switchFonts([["--font-sans", INTER]])
    expect(shown("--font-sans")).toBe(GEIST)

    await finish(INTER)
    expect(shown("--font-sans")).toBe(INTER)
  })

  it("does nothing for a font it already has", async () => {
    const { switchFonts, changes, requested, finish } = createPage()
    switchFonts([["--font-sans", GEIST]])
    await finish(GEIST)
    const before = changes()
    switchFonts([["--font-sans", GEIST]])
    await finish(GEIST)

    expect(changes()).toBe(before)
    expect(requested()).toEqual([`1em ${GEIST}`])
  })

  it("does not let one slow font hold up the others", async () => {
    const { switchFonts, shown, finish } = createPage()
    switchFonts([
      ["--font-sans", GEIST],
      ["--font-heading", GEIST],
    ])
    switchFonts([
      ["--font-sans", INTER],
      ["--font-heading", LORA],
    ])

    await finish(LORA)
    expect(shown("--font-sans")).toBe(GEIST)
    expect(shown("--font-heading")).toBe(LORA)
  })

  it("ignores a font that loads after another was chosen", async () => {
    const { switchFonts, shown, finish } = createPage()
    switchFonts([["--font-sans", GEIST]])
    switchFonts([["--font-sans", INTER]])
    switchFonts([["--font-sans", LORA]])

    await finish(LORA)
    await finish(INTER)
    expect(shown("--font-sans")).toBe(LORA)
  })

  it("changes the value even if the font does not load, and says so", async () => {
    const { switchFonts, shown, failed, finish } = createPage()
    switchFonts([["--font-sans", GEIST]])
    switchFonts([["--font-sans", LORA]])
    await finish(GEIST)
    expect(failed()).toEqual([])

    await finish(LORA, new DOMException("No network.", "NetworkError"))
    expect(shown("--font-sans")).toBe(LORA)
    expect(failed()).toEqual([LORA])
  })

  it("does not call it a failure when a value names no font", async () => {
    const { switchFonts, shown, failed, finish } = createPage()
    switchFonts([["--font-heading", LORA]])
    switchFonts([["--font-heading", SAME_AS_BODY]])

    await finish(SAME_AS_BODY, new DOMException("No font.", "SyntaxError"))
    expect(shown("--font-heading")).toBe(SAME_AS_BODY)
    expect(failed()).toEqual([])
  })
})

interface Load {
  readonly resolve: (faces: Array<FontFace>) => void
  readonly reject: (error: Error) => void
}

/** Stands in for the browser's fonts and for the rule with the variables. */
function createPage() {
  const values = new Map<string, string>()
  const loads = new Map<string, Load>()
  const requests: Array<string> = []
  const failed: Array<string> = []
  let changes = 0

  const switchFonts = createFontSwitch(
    {
      load: (font) => {
        requests.push(font)
        return new Promise((resolve, reject) =>
          loads.set(font, { resolve, reject })
        )
      },
    },
    {
      getPropertyValue: (name) => values.get(name) ?? "",
      setProperty: (name, value) => {
        changes++
        values.set(name, value ?? "")
      },
    },
    (value) => failed.push(value)
  )
  return {
    switchFonts,
    shown: (name: string) => values.get(name),
    /** How often a variable was set. */
    changes: () => changes,
    requested: () => requests,
    failed: () => failed,
    finish: async (value: string, error?: Error) => {
      const load = loads.get(`1em ${value}`)
      if (!load) throw new Error(`Nothing asked for ${value}`)
      if (error) load.reject(error)
      else load.resolve([])
      // Everything that waits for the load runs before the next task.
      await new Promise((resolve) => setTimeout(resolve))
    },
  }
}
