import { describe, expect, it } from "vitest"
import { readDesignName, unusedName } from "@/domain/design-name"

describe("readDesignName", () => {
  it.each([
    ["Acme UI", "Acme UI"],
    ["  Acme \n  UI ", "Acme UI"],
    ["Größe (v2.1) - A&B, C+D_E", "Größe (v2.1) - A&B, C+D_E"],
    ["デザイン हिन्दी", "デザイン हिन्दी"],
    ["é", "é"],
    ["x".repeat(60), "x".repeat(60)],
    ["𝒳".repeat(60), "𝒳".repeat(60)],
  ])("accepts %j", (text, name) => {
    expect(readDesignName(text)).toEqual({ ok: true, value: name })
  })

  it.each([
    ["", "Enter a name."],
    [" \t\n", "Enter a name."],
    ["x".repeat(61), "60 characters. This one has 61."],
    // Takes half a minute if it is cleaned up first.
    ["a" + "\u0301\u0323".repeat(120_000), "This one has 240001."],
    [`Acme "UI"`, `cannot have " in it. Use letters`],
    ["Acme's", "cannot have ' in it"],
    ["</style>", "cannot have < in it"],
    ["a;b", "cannot have ; in it"],
    ["${a}", "cannot have $ in it"],
    ["Acme 🎨", "cannot have 🎨 in it"],
    ["Acme\u202eUI", "cannot have an invisible character in it"],
    ["Acme\u0000UI", "cannot have an invisible character in it"],
  ])("rejects %j", (text, message) => {
    expect(readDesignName(text)).toEqual({
      ok: false,
      error: expect.stringContaining(message),
    })
  })
})

describe("unusedName", () => {
  it.each([
    [[], "My design"],
    [["Acme"], "My design"],
    [["My design"], "My design 2"],
    [["my DESIGN", "My design 2", "My design 4"], "My design 3"],
  ])("with %j taken", (taken, name) => {
    expect(unusedName("My design", taken)).toBe(name)
  })

  it("stays within the length of a name", () => {
    const long = "x".repeat(60)

    const name = unusedName(`${long} copy`, [long])

    expect(name).toBe(`${"x".repeat(58)} 2`)
    expect(readDesignName(name).ok).toBe(true)
  })
})
