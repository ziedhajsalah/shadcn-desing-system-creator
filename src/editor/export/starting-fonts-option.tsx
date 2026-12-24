import { useId } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"
import { themeFonts } from "@/domain/theme-fonts"
import type { FontSelection } from "@/domain/theme-fonts"
import { useDesignStore } from "@/editor/state/editor-context"
import { listNames } from "@/lib/list-names"

interface StartingFontsOptionProps {
  readonly design: DesignSystem
  readonly value: FontSelection
  readonly onChange: (value: FontSelection) => void
}

/**
 * Adds the fonts that the design keeps from its starting style. Only a project
 * that has other fonts needs them. Not there when there are none.
 */
export function StartingFontsOption({
  design,
  value,
  onChange,
}: StartingFontsOptionProps) {
  const id = useId()
  const { catalog } = useDesignStore()
  const changed = themeFonts(design, catalog, "changed").fonts
  const kept = themeFonts(design, catalog, "all").fonts.filter(
    (font) => !changed.includes(font)
  )
  if (kept.length === 0) return null

  const style = startingStyle(design, catalog).label
  const names = listNames(kept.map(({ label }) => label))
  return (
    <div className="flex gap-2.5">
      <Checkbox
        id={id}
        className="mt-px"
        aria-describedby={`${id}-description`}
        checked={value === "all"}
        onCheckedChange={(checked) => onChange(checked ? "all" : "changed")}
      />
      <div className="grid gap-1.5">
        <Label htmlFor={id}>Include {names}</Label>
        <p id={`${id}-description`} className="text-muted-foreground">
          A new {style} project already has{" "}
          {kept.length === 1 ? "this font" : "these fonts"}. Tick this if yours
          was made with another style, or still has a font from an earlier
          version of this design.
        </p>
      </div>
    </div>
  )
}
