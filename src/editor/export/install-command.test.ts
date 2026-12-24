import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { MAX_INSTALL_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import { installCommand } from "./install-command"

const design: DesignSystem = {
  ...createDesign(currentCatalog, "nova", "My design"),
  rules: { "cn-button-size-lg": "h-12 px-6" },
}

describe("installCommand", () => {
  it("holds the design in the address", () => {
    const command = installCommand("https://example.com", design, "changed")
    const payload = /^npx shadcn@latest add "https:\/\/example\.com\/r\/(.+)"$/
      .exec(command.ok ? command.value : "")
      ?.at(1)

    expect(unpackDesign(payload ?? "", getCatalog)).toEqual({
      ok: true,
      value: design,
    })
  })

  it("asks for every font only when told to", () => {
    const commands = (["changed", "all"] as const).map((fonts) =>
      installCommand("https://example.com", design, fonts)
    )

    expect(commands).toEqual([
      { ok: true, value: expect.not.stringContaining("?") },
      { ok: true, value: expect.stringMatching(/[\w-]\?fonts=all"$/) },
    ])
  })

  // Between double quotes, bash and zsh read $ ` \ and !, PowerShell reads $ and
  // `, and Windows' command prompt reads %.
  it("has nothing in its address that a shell would change", () => {
    const command = installCommand(
      "http://localhost:3000",
      {
        ...design,
        name: "$HOME `x` %PATH% !! \\ \" '",
      },
      "all"
    )

    expect(command.ok && command.value).toMatch(
      /^npx shadcn@latest add "[\w:/.?=-]+"$/
    )
  })

  it("fits in Windows' command prompt with the largest design", () => {
    const command = installCommand(
      "https://design-system-creator.a-long-company-name.example.com",
      designOfSize(MAX_INSTALL_PAYLOAD_LENGTH),
      "all"
    )

    // It accepts 8,191 characters. npx passes the address on to two commands of
    // its own there, with paths in the user's folder: at most 300 more.
    expect(command.ok && command.value.length).toBeGreaterThan(7000)
    expect(command.ok && command.value.length).toBeLessThan(8191 - 300)
  })

  it.each([
    [1.004, "It needs 1% more room than a command has."],
    [1.3, "It needs 30% more room than a command has."],
    [3, "It needs about 3 times the room that a command has."],
  ])("says how much too large a design is: %s", (size, error) => {
    const tooLarge = designOfSize(MAX_INSTALL_PAYLOAD_LENGTH * size)

    expect(installCommand("https://example.com", tooLarge, "changed")).toEqual({
      ok: false,
      error,
    })
  })

  it("says so for a design that fits in no link", () => {
    const rules = { "cn-button": "p-4 ".repeat(100_000) }

    expect(
      installCommand("https://example.com", { ...design, rules }, "changed")
    ).toEqual({
      ok: false,
      error: "It needs far more room than a command has.",
    })
  })
})

/** A design with a link of this length, or up to 16 characters less. */
function designOfSize(length: number): DesignSystem {
  const withClasses = (count: number): DesignSystem => ({
    ...design,
    rules: { "cn-button": noise.slice(0, count) },
  })
  const lengthOf = (count: number) => {
    const packed = packDesign(withClasses(count))
    return packed.ok ? packed.value.payload.length : Infinity
  }
  let [fits, tooLong] = [0, noise.length]
  while (tooLong - fits > 1) {
    const middle = Math.floor((fits + tooLong) / 2)
    if (lengthOf(middle) <= length) fits = middle
    else tooLong = middle
  }
  return withClasses(fits)
}

/** Digits that hardly compress. */
const noise = Array.from(
  { length: 8000 },
  (_, index) => `w-[${(index * 7919 * 104729) % 1_000_003}px]`
).join(" ")
