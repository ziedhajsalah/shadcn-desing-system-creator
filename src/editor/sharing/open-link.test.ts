import { strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { encodePayload } from "@/domain/link/encode-payload"
import { MAX_DESIGN_BYTES } from "@/domain/link/limits"
import { ok } from "@/domain/result"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"
import { openLink } from "./open-link"

const acme = createDesign(testCatalog, "nova", "Acme")

/** Packs any text, so tests can build links that the app never makes. */
function pack(text: string): string {
  return encodePayload(strToU8(text))
}

function open(payload: string, taken: ReadonlyArray<string> = []) {
  return openLink(payload, taken, findTestCatalog)
}

describe("openLink", () => {
  const payload = pack(JSON.stringify(acme))

  it("keeps the name from the link", () => {
    expect(open(payload, ["Bolt"])).toEqual(
      ok({ design: acme, nameInLink: "Acme" })
    )
  })

  it("finds another name if a saved design has it", () => {
    expect(open(payload, ["acme", "Acme 2"])).toEqual(
      ok({ design: { ...acme, name: "Acme 3" }, nameInLink: "Acme" })
    )
  })

  it.each([
    ["is empty", "", /^A part of this link is missing/],
    ["is cut off", payload.slice(0, -9), /^A part of this link is missing/],
    [
      "is too large",
      pack(JSON.stringify(acme).padEnd(MAX_DESIGN_BYTES + 1)),
      /^This link holds more than a design can have/,
    ],
    [
      "has a newer format",
      pack(JSON.stringify({ ...acme, schemaVersion: 2 })),
      /^A newer version of this app probably made this link/,
    ],
    [
      "needs newer shadcn files",
      pack(JSON.stringify({ ...acme, catalogVersion: "2999-01" })),
      /^A newer version of this app probably made this link/,
    ],
  ])("explains a link that %s", (_case, text, message) => {
    expect(open(text)).toEqual({
      ok: false,
      error: {
        code: "broken-link",
        message: expect.stringMatching(message),
        detail: null,
      },
    })
  })

  it.each([
    [
      "does not know",
      { rules: { "cn-nope": "p-4" } },
      `Unknown style rule "cn-nope".`,
    ],
    [
      "does not allow",
      { rules: { "cn-card": "bg-[url(//x.y)]" } },
      expect.stringMatching(/^Card, .*url/),
    ],
  ])("says what it %s", (_case, change, detail) => {
    expect(open(pack(JSON.stringify({ ...acme, ...change })))).toEqual({
      ok: false,
      error: {
        code: "broken-link",
        message: expect.stringMatching(/^This link has something in it that/),
        detail,
      },
    })
  })
})
