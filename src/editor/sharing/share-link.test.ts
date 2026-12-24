import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { MAX_DESIGN_BYTES } from "@/domain/link/limits"
import { unpackDesign } from "@/domain/link/unpack-design"
import { ok } from "@/domain/result"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"
import { readLinkHash } from "./link-hash"
import { shareLink } from "./share-link"

const design = createDesign(testCatalog, "nova", "Acme")

function share(shared: typeof design) {
  return shareLink("https://example.com", shared, findTestCatalog)
}

describe("shareLink", () => {
  it("holds the whole design after the #", () => {
    const edited: typeof design = {
      ...design,
      tokens: { ...design.tokens, light: { primary: "oklch(0.6 0.2 250)" } },
      rules: { "cn-card": "rounded-none py-8" },
    }
    const link = share(edited)
    const { origin, pathname, search, hash } = new URL(
      link.ok ? link.value : ""
    )

    expect(origin + pathname + search).toBe("https://example.com/editor")
    expect(
      unpackDesign(readLinkHash(hash.slice(1)) ?? "", findTestCatalog)
    ).toEqual(ok(edited))
  })

  it("says so when the design is too large", () => {
    const classes = "p-4 ".repeat(MAX_DESIGN_BYTES / 4)

    expect(share({ ...design, rules: { "cn-card": classes } })).toEqual({
      ok: false,
      error: "This design is too large to fit in a link.",
    })
  })

  it("gives no link that would not open", () => {
    expect(share({ ...design, rules: { "cn-nope": "p-4" } })).toEqual({
      ok: false,
      error: `Unknown style rule "cn-nope".`,
    })
  })
})
