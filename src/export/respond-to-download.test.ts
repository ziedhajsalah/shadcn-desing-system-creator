import { strFromU8, unzipSync } from "fflate"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { MAX_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { noise } from "@/domain/link/test-noise"
import type { FontSelection } from "@/domain/theme-fonts"
import { respondToDownload } from "@/export/respond-to-download.server"

const unedited = createDesign(currentCatalog, "nova", "Acme UI")

describe("respondToDownload", () => {
  it("answers with a zip of the design", async () => {
    const response = await respondToDownload(
      bodyOf(toPayload({ ...unedited, rules: { "cn-button": "h-11" } })),
      "changed"
    )

    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/zip")
    const files = await openFiles(response)
    expect(files["components/ui/button.tsx"]).toContain(`"h-11 `)
  })

  it("takes a design that is too long for an address", async () => {
    const classes = noise(150_000)
    const payload = toPayload({ ...unedited, rules: { "cn-card": classes } })
    expect(payload.length).toBeGreaterThan(100_000)

    const response = await respondToDownload(bodyOf(payload), "changed")

    const files = await openFiles(response)
    expect(files["components/ui/card.tsx"]).toContain(classes.slice(-1000))
  })

  it("brings the starting fonts when asked", async () => {
    const hasFonts = async (fonts: FontSelection) => {
      const body = bodyOf(toPayload(unedited))
      const files = await openFiles(await respondToDownload(body, fonts))
      return "fonts.css" in files
    }

    expect(await hasFonts("changed")).toBe(false)
    expect(await hasFonts("all")).toBe(true)
  })

  it.each([
    ["nothing", null],
    ["an empty text", bodyOf("")],
    ["another text", bodyOf("../secret")],
    ["bytes that are no text", bodyOf(new Uint8Array([0xff, 0x00, 0xc3]))],
    ["half of a payload", bodyOf(toPayload(unedited).slice(0, -10))],
  ])("explains what is wrong with %s", async (_case, body) => {
    const response = await respondToDownload(body, "changed")

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      code: "damaged-link",
      message: "This link is incomplete or damaged.",
    })
  })

  it("stops reading a body that is too long", async () => {
    const PIECE = 64 * 1024
    let sent = 0
    let isCancelled = false
    const endless = new ReadableStream<Uint8Array>({
      pull: (controller) => {
        sent += PIECE
        controller.enqueue(new Uint8Array(PIECE).fill(65))
      },
      cancel: () => {
        isCancelled = true
      },
    })

    const response = await respondToDownload(endless, "changed")

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      code: "too-large",
      message: "This link holds more data than a design can have.",
    })
    expect(isCancelled).toBe(true)
    // One piece to pass the limit, and one that the stream has ready.
    expect(sent).toBeLessThanOrEqual(MAX_PAYLOAD_LENGTH + 2 * PIECE)
  })
})

/** Sent in small pieces, as a network does. */
function bodyOf(content: string | Uint8Array): ReadableStream<Uint8Array> {
  const bytes =
    typeof content === "string" ? new TextEncoder().encode(content) : content
  let start = 0
  return new ReadableStream({
    pull: (controller) => {
      if (start >= bytes.length) return controller.close()
      controller.enqueue(bytes.slice(start, (start += 1000)))
    },
  })
}

function toPayload(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

async function openFiles(response: Response): Promise<Record<string, string>> {
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
  return Object.fromEntries(
    Object.entries(files).map(([path, bytes]) => [path, strFromU8(bytes)])
  )
}
