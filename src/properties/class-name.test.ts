import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { splitClassList } from "./class-list"
import { formatClassName, parseClassName } from "./class-name"

describe("parseClassName", () => {
  it.each([
    ["h-8", [], "h-8", "no"],
    ["dark:hover:h-8", ["dark", "hover"], "h-8", "no"],
    ["h-8!", [], "h-8", "after"],
    ["hover:!h-8", ["hover"], "h-8", "before"],
    ["-mt-2", [], "-mt-2", "no"],
    ["h-(--x)", [], "h-(--x)", "no"],
    ["h-(length:--x)", [], "h-(length:--x)", "no"],
    ["[color:red]", [], "[color:red]", "no"],
    ["data-[size=sm]:h-7", ["data-[size=sm]"], "h-7", "no"],
    [
      "[&_svg:not([class*='size-'])]:size-4",
      ["[&_svg:not([class*='size-'])]"],
      "size-4",
      "no",
    ],
    // The brackets and colons in quotes are only text.
    [`[&[title=')]:']]:h-8`, [`[&[title=')]:']]`], "h-8", "no"],
    [`[&_a[title="it's"]]:h-8`, [`[&_a[title="it's"]]`], "h-8", "no"],
    [
      "group-data-[variant=line]/tabs-list:data-active:h-8",
      ["group-data-[variant=line]/tabs-list", "data-active"],
      "h-8",
      "no",
    ],
    ["", [], "", "no"],
    ["hover:", ["hover"], "", "no"],
  ])("takes %s apart", (text, modifiers, utility, important) => {
    const name = parseClassName(text)

    expect(name).toEqual({ modifiers, utility, important })
    expect(formatClassName(name)).toBe(text)
  })

  it("loses nothing of the classes in the catalog", () => {
    for (const { rules } of currentCatalog.styles) {
      for (const text of Object.values(rules).flatMap(splitClassList)) {
        expect(formatClassName(parseClassName(text))).toBe(text)
      }
    }
  })
})
