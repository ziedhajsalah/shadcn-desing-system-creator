import { describe, expect, it, vi } from "vitest"
import { remember } from "./remember"

describe("remember", () => {
  it("asks once for each text", () => {
    const find = vi.fn((text: string) => text.length)
    const count = remember(find)

    expect([count("a"), count("bcd"), count("a"), count("bcd")]).toEqual([
      1, 3, 1, 3,
    ])
    expect(find).toHaveBeenCalledTimes(2)
  })

  it("also remembers that there is no answer", () => {
    const find = vi.fn(() => undefined)
    const nothing = remember(find)
    nothing("a")
    nothing("a")

    expect(find).toHaveBeenCalledTimes(1)
  })

  it("forgets, so that a long drag does not fill the memory", () => {
    const find = vi.fn((text: string) => text)
    const same = remember(find)
    for (let step = 0; step < 5000; step++) same(`h-[${step}px]`)
    find.mockClear()

    expect(same("h-[0px]")).toBe("h-[0px]")
    expect(find).toHaveBeenCalledTimes(1)
  })
})
