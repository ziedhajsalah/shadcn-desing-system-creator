import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { compileLink } from "@/export/compile-link.server"

const unedited = createDesign(currentCatalog, "nova", "Acme UI")

describe("compileLink", () => {
  it("compiles the design in the link", async () => {
    const compiled = await compileLink(
      toPayload({ ...unedited, rules: { "cn-button-size-icon": "size-12" } }),
      "changed"
    )

    if (!compiled.ok) throw new Error(compiled.error.message)
    expect(compiled.value.design.name).toBe("Acme UI")
    expect(compiled.value.components).toHaveLength(8)
    expect(
      compiled.value.components.find(({ id }) => id === "button")?.source
    ).toContain(`icon: "size-12",`)
  })

  it.each([
    ["damaged-link", toPayload(unedited).slice(0, -10)],
    ["unknown-style", toPayload({ ...unedited, style: "nope" })],
    [
      "unknown-catalog-version",
      toPayload({ ...unedited, catalogVersion: "1999-01" }),
    ],
  ])("returns the error for a link with a problem: %s", async (code, link) => {
    expect(await compileLink(link, "changed")).toMatchObject({
      ok: false,
      error: { code },
    })
  })
})

function toPayload(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}
