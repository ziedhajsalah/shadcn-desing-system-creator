import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { ColorTokenId } from "@/domain/catalog"
import { ChangedDot } from "@/editor/controls/changed-dot"
import { useDesign } from "@/editor/state/editor-context"
import { useColorToken } from "@/editor/state/use-editable-value"
import type { ColorScheme } from "@/preview/protocol"
import type { ColorGroup } from "./color-groups"
import { ThemeColorField } from "./theme-color-field"

interface ColorGroupItemProps {
  readonly group: ColorGroup
  readonly scheme: ColorScheme
}

/** A group that folds. Closed, it still shows its colours. */
export function ColorGroupItem({
  group: { id, label, colors },
  scheme,
}: ColorGroupItemProps) {
  const isChanged = useDesign(({ tokens }) =>
    colors.some((color) => Object.hasOwn(tokens[scheme], color.id))
  )
  return (
    <AccordionItem value={id}>
      <AccordionTrigger className="items-center gap-2 rounded-none border-0 px-4 hover:bg-accent hover:no-underline focus-visible:ring-inset **:data-[slot=accordion-trigger-icon]:ml-0">
        {label}
        {isChanged && <ChangedDot />}
        <span aria-hidden className="ml-auto flex gap-1">
          {colors.map((color) => (
            <Swatch key={color.id} id={color.id} scheme={scheme} />
          ))}
        </span>
      </AccordionTrigger>
      <AccordionContent className="grid gap-5 px-4 pt-1 pb-5">
        {colors.map((color) => (
          <ThemeColorField
            key={color.id}
            id={color.id}
            label={color.label}
            scheme={scheme}
          />
        ))}
      </AccordionContent>
    </AccordionItem>
  )
}

function Swatch({
  id,
  scheme,
}: {
  readonly id: ColorTokenId
  readonly scheme: ColorScheme
}) {
  const { value } = useColorToken(scheme, id)
  return (
    <span
      className="size-3 rounded-full ring-1 ring-foreground/20 ring-inset"
      style={{ background: value }}
    />
  )
}
