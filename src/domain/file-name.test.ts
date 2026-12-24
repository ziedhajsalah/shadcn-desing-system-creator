import { describe, expect, it } from "vitest"
import { toFileName } from "@/domain/file-name"

describe("toFileName", () => {
  it.each([
    ["Acme UI", "acme-ui"],
    ["R&D (v2.1)", "r-d-v2-1"],
    ["Дизайн 2", "дизайн-2"],
    ["デザイン", "デザイン"],
    // The last letter is an "e" with a separate accent.
    ["Cafe\u0301", "cafe\u0301"],
    ["Console", "console"],
  ])("keeps the letters and digits of %j", (name, expected) => {
    expect(toFileName(name)).toBe(expected)
  })

  it.each([
    ["../../etc/passwd", "etc-passwd"],
    ["C:\\Windows\\win.ini", "c-windows-win-ini"],
    ["a\0b\r\nc\u007f", "a-b-c"],
    ["-rf ~", "rf"],
    [".hidden", "hidden"],
    ["trailing. . .", "trailing"],
    [`<a href="x">|*?`, "a-href-x"],
    // Shows what comes after it backwards, so that "gpj.exe" looks like a picture.
    ["photo\u202egpj.exe", "photo-gpj-exe"],
  ])("leaves out what a computer could misread: %j", (name, expected) => {
    expect(toFileName(name)).toBe(expected)
  })

  it.each(["", "...", "/", " - ", "🎨", "\ud83c"])(
    "has a name for a design without letters: %j",
    (name) => {
      expect(toFileName(name)).toBe("design-system")
    }
  )

  it.each(["CON", "nul", "(Aux)", "prn.", "COM1", "lpt9", "com²"])(
    "does not use a name that Windows keeps for itself: %j",
    (name) => {
      expect(toFileName(name)).toBe("design-system")
    }
  )

  it("fits in the 255 bytes that a file system has for a name", () => {
    // The longest name of a design, in letters of four bytes.
    const name = toFileName("𐐀".repeat(60))

    expect(new TextEncoder().encode(`${name}.zip`).length).toBeLessThan(255)
  })
})
