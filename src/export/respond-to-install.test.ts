import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { packDesign } from "@/domain/link/pack-design"
import type { FontSelection } from "@/domain/theme-fonts"
import { respondToInstall } from "@/export/respond-to-install.server"

const packed = packDesign(createDesign(currentCatalog, "nova", "Acme UI"))
if (!packed.ok) throw new Error(packed.error.message)
const { payload } = packed.value
const options = { origin: "https://example.com", fonts: "changed" } as const

describe("respondToInstall", () => {
  it.each([payload, `${payload}.json`])(
    "answers with the item: %s",
    async (link) => {
      const response = await respondToInstall(link, options)

      expect(response.status).toBe(200)
      expect(response.headers.get("content-type")).toContain("application/json")
      expect(await response.json()).toMatchObject({
        type: "registry:style",
        title: "Acme UI",
      })
    }
  )

  it("sends the CLI to the same address for the fonts", async () => {
    const readFonts = async (fonts: FontSelection) => {
      const response = await respondToInstall(payload, { ...options, fonts })
      return (await response.json()).registryDependencies
    }

    expect(await readFonts("changed")).toEqual([])
    expect(await readFonts("all")).toEqual([
      `https://example.com/r/fonts/${currentCatalog.version}/font-sans/geist`,
    ])
  })

  it.each(["", ".json", "xxx", "\0", "../secret", payload.slice(0, -10)])(
    "answers a bad link with a message that the CLI shows: %j",
    async (link) => {
      const response = await respondToInstall(link, options)

      expect(response.status).toBe(404)
      expect(response.headers.get("content-type")).toContain("application/json")
      expect(await response.json()).toEqual({
        code: "damaged-link",
        message: "This link is incomplete or damaged.",
      })
    }
  )
})
