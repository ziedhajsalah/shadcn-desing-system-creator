import { describe, expect, it } from "vitest"
import { classifyClass } from "./class-names"

describe("classifyClass", () => {
  it.each([
    // Each of these would cancel or override an edit made with a control.
    "bg-muted",
    "dark:data-active:bg-input/30",
    "h-[calc(100%-1px)]",
    "size-4",
    "pl-2",
    "gap-x-1",
    "border-t",
    "rounded-t-xl",
    "text-foreground/60",
    "text-sm",
    "focus-visible:ring-[3px]",
    "focus-visible:ring-ring/50",
    "focus-visible:outline-ring",
    "disabled:opacity-50",
    "[&_svg:not([class*='a:b'])]:text-current",
    "bg-muted!",
  ])("%s is a look", (name) => {
    expect(classifyClass(name)).toBe("look")
  })

  it.each([
    "flex",
    "sm:flex-row",
    "items-center",
    "w-full",
    "max-h-(--available-height)",
    "-translate-x-1/2",
    "after:-inset-x-3",
    "outline-none",
    "transition-all",
    "group/button",
    "@container/card-header",
    "[&_svg]:shrink-0",
  ])("%s is layout", (name) => {
    expect(classifyClass(name)).toBe("layout")
  })

  it("tells rules from the names shadcn resolves itself", () => {
    expect(classifyClass("cn-button-size-default")).toBe("rule")
    expect(classifyClass("cn-font-heading")).toBe("reserved")
    expect(classifyClass("cn-menu-translucent")).toBe("reserved")
  })

  it("does not guess about a class it has never seen", () => {
    expect(classifyClass("backdrop-blur-xs")).toBe("unknown")
    expect(classifyClass("hover:underline")).toBe("unknown")
  })
})
