import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { unpackDesign } from "@/domain/link/unpack-design"
import { installCommand } from "./install-command"

describe("installCommand", () => {
  const design: DesignSystem = {
    ...createDesign(currentCatalog, "nova", "My design"),
    rules: { "cn-button-size-lg": "h-12 px-6" },
  }

  it("holds the design in the address", () => {
    const command = installCommand("https://example.com", design)
    const payload = /^npx shadcn@latest add "https:\/\/example\.com\/r\/(.+)"$/
      .exec(command.ok ? command.value : "")
      ?.at(1)

    expect(unpackDesign(payload ?? "", getCatalog)).toEqual({
      ok: true,
      value: design,
    })
  })

  it("says so when the design does not fit in a command", () => {
    // Digits that hardly compress.
    const classes = Array.from(
      { length: 2000 },
      (_, index) => `w-[${(index * 7919 * 104729) % 1_000_003}px]`
    ).join(" ")
    const command = installCommand("https://example.com", {
      ...design,
      rules: { "cn-button": classes },
    })

    expect(command).toEqual({
      ok: false,
      error: "This design has too many changes for an install command.",
    })
  })
})
