import { deflateSync, strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { toBase64Url } from "@/domain/link/base64url"
import { MAX_DESIGN_BYTES, MAX_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const design = createDesign(testCatalog, "nova", "Acme")
const packed = packDesign(design)
if (!packed.ok) throw new Error(packed.error.message)
const { payload } = packed.value

function unpack(text: string) {
  return unpackDesign(text, findTestCatalog)
}

/** Packs any text, so tests can build links that the app never makes. */
function packText(text: string): string {
  return toBase64Url(deflateSync(strToU8(text)))
}

describe("unpackDesign", () => {
  it("still opens a link made when the format was introduced", () => {
    const oldLink =
      "PY3BCoMwEER_RfbUghEVWoq3_kTvS7IYMW5kEwsi-feuHnoadnbmzQEWM4Y4fkjSFBkGyJSy6aAGxoX0fluVGmQLlGDQAhuL4vQjcWNHznBkqtbdvKDUkKynBf-4Tp28hxPE8YsKynEmvkgOZVbVUphGn09rlWlB2TUd52D9rW2eVdv0Vf9o7xfdo5BuH6WUHw"

    expect(unpack(oldLink)).toEqual({
      ok: true,
      value: {
        ...design,
        tokens: { ...design.tokens, light: { primary: "oklch(0.6 0.2 250)" } },
        rules: { "cn-card": "rounded-none py-8" },
      },
    })
  })

  it.each([
    ["nothing", ""],
    ["one character", "A"],
    ["characters outside the alphabet", `${payload}!`],
    ["the other base64 alphabet", payload.replace(/^./, "+")],
    ["spaces", `${payload.slice(0, 10)} ${payload.slice(10)}`],
    ["text that is not compressed", toBase64Url(strToU8("not compressed"))],
    ["text that is not JSON", packText("not json")],
    ["cut-off JSON", packText(JSON.stringify(design).slice(0, -1))],
    [
      "bytes that are not UTF-8",
      toBase64Url(deflateSync(new Uint8Array([0x22, 0xff, 0x22]))),
    ],
  ])("reports %s as damaged", (_case, text) => {
    expect(unpack(text)).toMatchObject({
      ok: false,
      error: { code: "damaged-link" },
    })
  })

  it("reports a link cut off at any point as damaged", () => {
    for (let length = 0; length < payload.length; length++) {
      expect(unpack(payload.slice(0, length))).toMatchObject({
        ok: false,
        error: { code: "damaged-link" },
      })
    }
  })

  it("never throws for a link with one wrong character", () => {
    for (let index = 0; index < payload.length; index++) {
      for (const wrong of "Az5-_") {
        const text = payload.slice(0, index) + wrong + payload.slice(index + 1)

        expect(() => unpack(text)).not.toThrow()
      }
    }
  })

  it.each([
    ["null", "null", "invalid-shape"],
    ["a list", "[]", "invalid-shape"],
    ["an empty object", "{}", "unsupported-schema-version"],
    [
      "very deep nesting",
      `{"schemaVersion":1,"name":${"[".repeat(1e5)}${"]".repeat(1e5)}}`,
      "invalid-shape",
    ],
    [
      "an unknown rule",
      JSON.stringify({ ...design, rules: { "cn-nope": "p-4" } }),
      "unknown-rule",
    ],
  ])("reports valid JSON of the wrong shape: %s", (_case, json, code) => {
    expect(unpack(packText(json))).toMatchObject({ ok: false, error: { code } })
  })
})

describe("unpackDesign stops at the size limit", () => {
  /** A valid design followed by spaces, which JSON allows. */
  const padded = (bytes: number) => JSON.stringify(design).padEnd(bytes)

  it("and not a byte earlier", () => {
    expect(unpack(packText(padded(MAX_DESIGN_BYTES))).ok).toBe(true)
    expect(unpack(packText(padded(MAX_DESIGN_BYTES + 1)))).toMatchObject({
      ok: false,
      error: { code: "too-large" },
    })
  })

  it("for a small link that expands to 32 MB", () => {
    const bomb = packText(padded(32 * 1024 * 1024))

    // Small enough that only the decompressed size can be the reason.
    expect(bomb.length).toBeLessThan(MAX_PAYLOAD_LENGTH / 4)
    expect(unpack(bomb)).toMatchObject({
      ok: false,
      error: { code: "too-large" },
    })
  })

  it("while decompressing, before it reads the rest", () => {
    const bomb = deflateSync(strToU8(padded(32 * 1024 * 1024)))
    // 512 bytes expand to about 500 KB, and then the data ends too early. Code
    // that decompresses first and checks later finds the damage.
    const cutOff = toBase64Url(bomb.subarray(0, 512))

    expect(unpack(cutOff)).toMatchObject({
      ok: false,
      error: { code: "too-large" },
    })
  })

  it("for a link too long to be a design, without decoding it", () => {
    expect(unpack("A".repeat(MAX_PAYLOAD_LENGTH + 1))).toMatchObject({
      ok: false,
      error: { code: "too-large" },
    })
  })
})
