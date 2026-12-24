import { deflateSync, strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { toBase64Url } from "@/domain/link/base64url"
import { addChecksum } from "@/domain/link/checksum"
import { encodePayload } from "@/domain/link/encode-payload"
import { MAX_DESIGN_BYTES, MAX_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { noise } from "@/domain/link/test-noise"
import { unpackDesign } from "@/domain/link/unpack-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

const design = createDesign(testCatalog, "nova", "Acme")
const packed = packDesign(design)
if (!packed.ok) throw new Error(packed.error.message)
const { payload } = packed.value

function unpack(text: string) {
  return unpackDesign(text, findTestCatalog)
}

/** Packs any text, so tests can build links that the app never makes. */
function packText(text: string): string {
  return encodePayload(strToU8(text))
}

describe("unpackDesign", () => {
  it("still opens a link made when the checksum was introduced", () => {
    const oldLink =
      "PY3BCoMwEER_RfbUghEVWoq3_kTvS7IYMW5kEwsi-feuHnoadnbmzQEWM4Y4fkjSFBkGyJSy6aAGxoX0fluVGmQLlGDQAhuL4vQjcWNHznBkqtbdvKDUkKynBf-4Tp28hxPE8YsKynEmvkgOZVbVUphGn09rlWlB2TUd52D9rW2eVdv0Vf9o7xfdo5BuH6WUH-VfNQ"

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
    [
      "text that is not compressed",
      toBase64Url(addChecksum(strToU8("not compressed"))),
    ],
    [
      "a design without a checksum",
      toBase64Url(deflateSync(strToU8(JSON.stringify(design)))),
    ],
    ["text that is not JSON", packText("not json")],
    ["cut-off JSON", packText(JSON.stringify(design).slice(0, -1))],
    [
      "bytes that are not UTF-8",
      encodePayload(new Uint8Array([0x22, 0xff, 0x22])),
    ],
  ])("reports %s as damaged", (_case, text) => {
    expect(unpack(text)).toMatchObject({
      ok: false,
      error: { code: "damaged-link" },
    })
  })

  // Someone can damage the data of a link on purpose, and calculate the checksum.
  it("never throws, whatever the checksum belongs to", () => {
    const data = deflateSync(strToU8(JSON.stringify(design)))
    for (let index = 0; index < data.length; index++) {
      const cutOff = toBase64Url(addChecksum(data.subarray(0, index)))
      expect(unpack(cutOff)).toMatchObject({
        ok: false,
        error: { code: "damaged-link" },
      })

      for (const wrong of [0x00, 0x55, 0xaa, 0xff]) {
        const changed = data.slice()
        changed[index] = wrong
        const text = toBase64Url(addChecksum(changed))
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

describe("unpackDesign finds what happens to links on their way", () => {
  // About as long as the link of a design with 30 edits.
  const typical = packDesign({
    ...design,
    tokens: {
      shared: { radius: "1rem" },
      light: { primary: "oklch(0.6 0.2 250)", ring: "oklch(0.7 0.1 250)" },
      dark: { background: "oklch(0.1 0 0)" },
    },
    rules: { "cn-button": noise(600), "cn-card": "rounded-none py-8" },
  })
  const link = typical.ok ? typical.value.payload : ""

  /** The links that open. All others have to be reported as damaged. */
  function opened(links: Iterable<string>): Array<string> {
    return Array.from(links).filter((text) => {
      const result = unpack(text)
      if (!result.ok) expect(result.error.code).toBe("damaged-link")
      return result.ok
    })
  }

  // It opens 45,000 links. That takes two seconds, and much longer on a computer
  // that is busy with other things.
  it("a wrong character, wherever it is", { timeout: 60_000 }, () => {
    const found = opened(withOneWrongCharacter(link))

    // The last character can have bits left over, which mean nothing.
    for (const text of found) {
      expect(text.slice(0, -1)).toBe(link.slice(0, -1))
      expect(unpack(text)).toEqual(unpack(link))
    }
    expect(found.length).toBeLessThan(16)
  })

  it("two characters that swapped places", () => {
    const swapped = Array.from(link.slice(1), (character, index) => {
      const rest = link.slice(index + 2)
      return link.slice(0, index) + character + link.charAt(index) + rest
    }).filter((text) => text !== link)

    expect(swapped.length).toBeGreaterThan(500)
    expect(opened(swapped)).toEqual([])
  })

  it("an end that is missing", () => {
    const cutOff = Array.from(link, (_, length) => link.slice(0, length))

    expect(opened(cutOff)).toEqual([])
  })

  it("a character that is missing, or there twice", () => {
    const changed = Array.from(link, (_, index) => [
      link.slice(0, index) + link.slice(index + 1),
      link.slice(0, index + 1) + link.slice(index),
    ]).flat()

    expect(opened(changed)).toEqual([])
  })
})

function* withOneWrongCharacter(link: string): Generator<string> {
  for (let index = 0; index < link.length; index++) {
    for (const wrong of ALPHABET) {
      if (wrong === link[index]) continue
      yield link.slice(0, index) + wrong + link.slice(index + 1)
    }
  }
}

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
    const cutOff = toBase64Url(addChecksum(bomb.subarray(0, 512)))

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
