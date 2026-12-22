import { describe, expect, it } from "vitest"
import { SAME_AS_BODY, readFontChoice } from "@/domain/font-choice"
import { testCatalog } from "@/domain/test-catalog"

const { fonts } = testCatalog

describe("readFontChoice", () => {
  it.each(fonts)("recognises $label", (font) => {
    expect(readFontChoice(font.value, fonts)).toEqual({ kind: "catalog", font })
  })

  it("recognises a heading font that follows the body font", () => {
    expect(readFontChoice(SAME_AS_BODY, fonts)).toEqual({
      kind: "same-as-body",
    })
  })

  it.each(["ui-monospace, monospace", "Lora", "constructor", ""])(
    "says that %j is none of them",
    (value) => {
      expect(readFontChoice(value, fonts)).toEqual({ kind: "other" })
    }
  )
})
