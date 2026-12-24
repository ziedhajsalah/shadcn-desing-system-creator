import { useColorToken } from "@/editor/state/use-editable-value"
import { useView } from "@/editor/state/editor-context"

/**
 * A small popup with the shadow, in the colours of the design. It does not wait
 * for the compiler, so it follows the pointer when the preview cannot.
 */
export function ShadowSample({ value }: { readonly value: string }) {
  const scheme = useView((view) => view.colorScheme)
  const background = useColorToken(scheme, "background").value
  const popover = useColorToken(scheme, "popover").value
  const border = useColorToken(scheme, "border").value
  return (
    <span
      aria-hidden
      className="flex h-20 w-full justify-center overflow-hidden rounded-md border pt-4"
      style={{ backgroundColor: background }}
    >
      <span
        data-slot="shadow-sample"
        className="h-7 w-8 rounded-sm border"
        style={{
          backgroundColor: popover,
          borderColor: border,
          boxShadow: value,
        }}
      />
    </span>
  )
}
