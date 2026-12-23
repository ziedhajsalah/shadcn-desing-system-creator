import { describe, expect, it } from "vitest"
import {
  findClassSlots,
  readConstant,
  rewriteImports,
} from "./typescript-source"

const slots = (source: string) =>
  findClassSlots("test.tsx", source).map((slot) => slot.map(({ text }) => text))

describe("findClassSlots", () => {
  it("finds the classes of elements, in source order", () => {
    expect(
      slots(`
        const a = <A className="one" render={<B className={"two"} />} />
        const b = <A className={cn("three", variants({ size }), "four", className)} />
        const c = <A className={className} title="five" />
        const d = mergeProps({ className: cn(variants(), "six") }, props)
      `)
    ).toEqual([["one"], ["two"], ["three", "four"], ["six"]])
  })

  it("finds the base and each option of cva()", () => {
    expect(
      slots(`
        cva("base", {
          variants: { size: { sm: "small", "icon-sm": "icon" } },
          defaultVariants: { size: "sm" },
        })
      `)
    ).toEqual([["base"], ["small"], ["icon"]])
  })

  it.each([
    ["a template", "<A className={`cn-a ${b}`} />"],
    ["a condition", `<A className={on ? "cn-a" : "cn-b"} />`],
    ["a condition in cn()", `<A className={cn("cn-a", on && "flex")} />`],
    ["compound variants", `cva("cn-a", { compoundVariants: [] })`],
    ["a computed option", `cva("cn-a", { variants: { size: sizes } })`],
    ["a cn-* name elsewhere", `const name = "cn-a"`],
    ["a cn-* name later in cn()", `<A className={cn("flex", "cn-a")} />`],
  ])("refuses %s and says where it is", (_, source) => {
    expect(() => slots(source)).toThrow(/^test\.tsx:1: unrecognised /)
  })
})

describe("readConstant", () => {
  const read = (source: string) => readConstant("test.ts", source, "DATA")

  it("reads plain data without running it", () => {
    expect(
      read(`
        import { type Item } from "elsewhere"
        export const DATA: Item[] = [
          { name: "a", "dashed-key": 1, on: true, off: false },
        ] as const satisfies Item[]
      `)
    ).toEqual([{ name: "a", "dashed-key": 1, on: true, off: false }])
  })

  it("refuses anything that would have to run", () => {
    expect(() => read(`const DATA = { a: load() }`)).toThrow("test.ts:1")
    expect(() => read(`const DATA = { ...others }`)).toThrow("test.ts:1")
    expect(() => read(`const OTHER = 1`)).toThrow("called DATA")
  })
})

describe("rewriteImports", () => {
  it("changes import paths and nothing else", () => {
    const source = `import { a } from "x"\nconst b = "x"\n`
    expect(rewriteImports("test.ts", source, (path) => `./${path}`)).toBe(
      `import { a } from "./x"\nconst b = "x"\n`
    )
  })
})
