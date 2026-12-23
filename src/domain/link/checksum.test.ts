import { strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { addChecksum, crc24, removeChecksum } from "@/domain/link/checksum"

describe("crc24", () => {
  // The first is the start value in RFC 9580. For the others, compare the line
  // that starts with "=" in the output of `printf 'a' | gpg --enarmor`.
  it.each([
    ["", 0xb704ce],
    ["a", 0xf25713],
    ["123456789", 0x21cf02],
    ["The quick brown fox jumps over the lazy dog", 0xa2618c],
  ])("of %j", (text, sum) => {
    expect(crc24(strToU8(text))).toBe(sum)
  })
})

describe("removeChecksum", () => {
  const data = strToU8("some data")
  const checked = addChecksum(data)

  it("gives back what addChecksum got", () => {
    expect(checked).toHaveLength(data.length + 3)
    expect(removeChecksum(checked)).toEqual(data)
    expect(removeChecksum(addChecksum(new Uint8Array()))).toEqual(
      new Uint8Array()
    )
  })

  it.each([0, 1, 2])("refuses %d bytes, which hold no checksum", (length) => {
    expect(removeChecksum(new Uint8Array(length))).toBeNull()
  })
})
