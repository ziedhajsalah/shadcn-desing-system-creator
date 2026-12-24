import { describe, expect, it } from "vitest"
import { readLinkHash } from "./link-hash"

const payload = "q1Yyc-_9Zx"

describe("readLinkHash", () => {
  it("gives the payload as it is", () => {
    expect(readLinkHash(payload)).toBe(payload)
  })

  it.each([
    ["a full stop", "."],
    ["a comma", ","],
    ["a round bracket", ")"],
    ["an angle bracket", ">"],
    ["a quote and a full stop", "”."],
    ["Markdown", "**"],
    ["the bracket and the text after it", "),then"],
    ["a tracking code", "?utm_source=chat"],
    ["another tracking code", "&fbclid=abc"],
    ["a space", " "],
  ])("leaves out %s at the end", (_case, added) => {
    expect(readLinkHash(payload + added)).toBe(payload)
  })

  it.each([" ", "\n", "\r\n  "])("leaves out %j in the middle", (space) => {
    const broken = payload.slice(0, 4) + space + payload.slice(4)

    expect(readLinkHash(broken)).toBe(payload)
  })

  it("tells a link without a design from no link", () => {
    expect(readLinkHash("")).toBeNull()
    expect(readLinkHash(".")).toBe("")
  })
})
