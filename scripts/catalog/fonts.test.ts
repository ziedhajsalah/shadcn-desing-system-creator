import { describe, expect, it } from "vitest"
import { readCommitted } from "./committed-release"
import { readFonts } from "./fonts"

const source = await readCommitted("upstream/font-definitions.ts")

describe("readFonts", () => {
  it("reads every font that shadcn offers", () => {
    const fonts = readFonts(source)
    const count = (type: string) =>
      fonts.filter((font) => font.type === type).length

    expect([count("sans"), count("serif"), count("mono")]).toEqual([17, 7, 2])
    expect(fonts).toContainEqual({
      id: "instrument-serif",
      label: "Instrument Serif",
      type: "serif",
      value: "'Instrument Serif', serif",
      packageName: "@fontsource/instrument-serif",
      google: {
        importName: "Instrument_Serif",
        subsets: ["latin"],
        weights: ["400"],
      },
    })
  })

  it("refuses a type it does not know", () => {
    expect(() =>
      readFonts(source.replace(`type: "mono",`, `type: "display",`))
    ).toThrow("jetbrains-mono has the unknown type display")
  })

  it("refuses a provider it does not know", () => {
    expect(() =>
      readFonts(
        source.replace(
          `provider: "google",\n    import: "Lora"`,
          `provider: "local",\n    import: "Lora"`
        )
      )
    ).toThrow("lora has the unknown provider local")
  })
})
