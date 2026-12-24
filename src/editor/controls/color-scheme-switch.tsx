import { useView, useViewStore } from "@/editor/state/editor-context"
import type { ColorScheme } from "@/preview/protocol"
import { SegmentedControl } from "./segmented-control"

interface ColorSchemeSwitchProps {
  /** For screen readers. */
  readonly label: string
  /** The modes to mark as changed. */
  readonly changed?: Readonly<Record<ColorScheme, boolean>>
}

/** Light or dark, for the preview and for everything that edits its colours. */
export function ColorSchemeSwitch({ label, changed }: ColorSchemeSwitchProps) {
  const viewStore = useViewStore()
  return (
    <SegmentedControl<ColorScheme>
      label={label}
      options={[
        { id: "light", label: "Light", isChanged: changed?.light },
        { id: "dark", label: "Dark", isChanged: changed?.dark },
      ]}
      value={useView(({ colorScheme }) => colorScheme)}
      onChange={(colorScheme) => viewStore.setState({ colorScheme })}
    />
  )
}
