import { describe, expect, it } from "vitest"
import { toPreviewSource } from "./preview-source"

describe("toPreviewSource", () => {
  it("resolves imports and icons", async () => {
    const source = `import { Button } from "@/registry/bases/base/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

const a = <Button className="cn-dialog-close"><IconPlaceholder lucide="XIcon" tabler="IconX" /></Button>
`
    const preview = await toPreviewSource("dialog", source)

    expect(preview).toContain(`import { Button } from "./button"`)
    expect(preview).toContain(`import { XIcon } from "lucide-react"`)
    expect(preview).toMatch(/<XIcon\s*\/>/)
    expect(preview).not.toContain("IconPlaceholder")
  })

  it("adds the classes of the rules wherever a cn-* name is", async () => {
    const source = `"use client"

import { cva } from "class-variance-authority"
import { cn } from "cn"

const variants = cva("cn-badge", { variants: { size: { sm: "cn-badge-sm" } } })
const a = <A className="cn-a flex" render={<B className="flex" />} />
const b = <A className={cn("cn-b flex", "grid", className)} />
const c = mergeProps({ className: cn(variants(), className) }, props)
`

    // Not in cva(), which runs before there are rules. It gets another cva().
    expect(await toPreviewSource("badge", source)).toBe(`"use client"

import { cva } from "@/catalog/live-rules"
import { cn } from "cn"
import { withRules } from "@/catalog/live-rules"

const variants = cva("cn-badge", { variants: { size: { sm: "cn-badge-sm" } } })
const a = <A className={withRules("cn-a flex")} render={<B className="flex" />} />
const b = <A className={cn(withRules("cn-b flex"), "grid", className)} />
const c = mergeProps({ className: cn(variants(), className) }, props)
`)
  })

  it("refuses an import it cannot resolve", async () => {
    await expect(
      toPreviewSource("dialog", `import { x } from "@/hooks/x"\n`)
    ).rejects.toThrow("dialog.tsx: cannot resolve @/hooks/x")
  })
})
