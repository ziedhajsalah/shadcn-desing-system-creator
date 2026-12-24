import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { respondToFont } from "@/export/respond-to-font.server"

const { version } = currentCatalog

describe("respondToFont", () => {
  it("answers with the item of a font", async () => {
    const response = respondToFont(version, "font-heading", "lora")

    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toContain("application/json")
    expect(await response.json()).toMatchObject({
      name: "font-lora",
      font: { variable: "--font-heading" },
    })
  })

  it.each([
    ["1999-01", "font-sans", "lora"],
    [version, "radius", "lora"],
    [version, "--font-sans", "lora"],
    [version, "font-sans", "comic-sans"],
    [version, "font-sans", "constructor"],
    [version, "font-sans", "../../secret"],
    ["__proto__", "font-sans", "<script>alert(1)</script>"],
    ["", "", ""],
  ])(
    "answers anything else with the same text: %j %j %j",
    async (catalogVersion, token, font) => {
      const response = respondToFont(catalogVersion, token, font)

      expect(response.status).toBe(404)
      expect(response.headers.get("content-type")).toContain("application/json")
      expect(await response.json()).toEqual({
        message: "There is no such font.",
      })
    }
  )
})
