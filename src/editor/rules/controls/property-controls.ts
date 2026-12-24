import type { ComponentType } from "react"
import type { PropertyAdapter } from "@/properties/property-adapter"
import type { AnyProperty } from "@/properties/property-groups"
import { ColorControl } from "./color-control"
import { FontSizeControl } from "./font-size-control"
import { FontWeightControl } from "./font-weight-control"
import { LengthControl } from "./length-control"
import { OpacityControl } from "./opacity-control"
import { PercentControl } from "./percent-control"
import { PixelsControl } from "./pixels-control"
import type { PropertyControlProps } from "./property-control"
import { RadiusControl } from "./radius-control"
import { ShadowControl } from "./shadow-control"

type Kind = AnyProperty["kind"]

/** The type of the values of all properties of a kind. */
type ValueOf<TKind extends Kind> =
  Extract<AnyProperty, { readonly kind: TKind }> extends PropertyAdapter<
    infer TValue,
    TKind
  >
    ? TValue
    : never

/** The control for each kind of value. A new kind needs a line here. */
const CONTROLS: {
  readonly [TKind in Kind]: ComponentType<PropertyControlProps<ValueOf<TKind>>>
} = {
  length: LengthControl,
  pixels: PixelsControl,
  radius: RadiusControl,
  color: ColorControl,
  "font-size": FontSizeControl,
  "font-weight": FontWeightControl,
  percent: PercentControl,
  opacity: OpacityControl,
  shadow: ShadowControl,
}

/**
 * The same table for code that has any property. A property's values are of the
 * type that its control asks for, as the type above checks, but TypeScript cannot
 * follow that for a kind it only learns at run time.
 */
export const PROPERTY_CONTROLS = CONTROLS as Readonly<
  Record<Kind, ComponentType<PropertyControlProps<unknown>>>
>
