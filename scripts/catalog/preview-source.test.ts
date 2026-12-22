import { describe, expect, it } from "vitest"
import { toPreviewSource } from "./preview-source"

describe("toPreviewSource", () => {
  it("resolves imports and icons, and keeps cn-* names", async () => {
    const source = `import { Button } from "@/registry/bases/base/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

const a = <Button className="cn-dialog-close"><IconPlaceholder lucide="XIcon" tabler="IconX" /></Button>
`
    const preview = await toPreviewSource("dialog", source)

    expect(preview).toContain(`import { Button } from "./button"`)
    expect(preview).toContain(`import { XIcon } from "lucide-react"`)
    expect(preview).toMatch(/<XIcon\s*\/>/)
    expect(preview).toContain(`className="cn-dialog-close"`)
    expect(preview).not.toContain("IconPlaceholder")
  })

  it("refuses an import it cannot resolve", async () => {
    await expect(
      toPreviewSource("dialog", `import { x } from "@/hooks/x"\n`)
    ).rejects.toThrow("dialog.tsx: cannot resolve @/hooks/x")
  })
})
