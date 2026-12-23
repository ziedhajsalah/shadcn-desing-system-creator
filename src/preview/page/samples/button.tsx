import { PlusIcon } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/catalog/2026-12/preview/button"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { ICON_PLACES, WithIcon } from "./layout/with-icon"

type ButtonProps = ComponentProps<typeof Button>

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const satisfies ReadonlyArray<ButtonProps["variant"]>

const SIZES = [
  "xs",
  "sm",
  "default",
  "lg",
  "icon-xs",
  "icon-sm",
  "icon",
  "icon-lg",
] as const satisfies ReadonlyArray<ButtonProps["size"]>

const STATES = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
  "open",
] as const satisfies ReadonlyArray<ShownState>

/** Those with text. An icon beside the text needs less space at its side. */
const TEXT_SIZES = [
  "xs",
  "sm",
  "default",
  "lg",
] as const satisfies ReadonlyArray<ButtonProps["size"]>

/**
 * Button in every variant and size, and every variant in each state. The states
 * are in the default size only: all of them together would be 288 buttons.
 */
export function ButtonSample() {
  return (
    <SampleSection title="Button">
      <SampleTable
        label="Button variants and sizes"
        rowKind="Variant"
        rows={VARIANTS}
        columnKind="Size"
        columns={SIZES}
        nameOf={(variant, size) => `button/${variant}/${size}`}
        renderSample={(variant, size) =>
          size.startsWith("icon") ? (
            <Button variant={variant} size={size} aria-label="Add">
              <PlusIcon />
            </Button>
          ) : (
            <Button variant={variant} size={size}>
              Button
            </Button>
          )
        }
      />
      <SampleTable
        label="Button variants and states"
        rowKind="Variant"
        rows={VARIANTS}
        columnKind="State"
        columns={STATES}
        nameOf={(variant, state) => `button/${variant}/default/${state}`}
        renderSample={(variant, state) => (
          <Button variant={variant} {...showState(state)}>
            Button
          </Button>
        )}
      />
      <SampleTable
        label="Buttons with an icon and text"
        rowKind="Icon"
        rows={ICON_PLACES}
        columnKind="Size"
        columns={TEXT_SIZES}
        nameOf={(place, size) => `button/${place}/${size}`}
        renderSample={(place, size) => (
          <Button size={size}>
            <WithIcon place={place}>Button</WithIcon>
          </Button>
        )}
      />
    </SampleSection>
  )
}
