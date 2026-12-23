import type { ComponentType } from "react"
import { BadgeSample } from "./badge"
import { ButtonSample } from "./button"
import { CardSample } from "./card"
import { CheckboxSample } from "./checkbox"
import { DialogSample } from "./dialog"
import { InputSample } from "./input"
import { SelectSample } from "./select"
import { TabsSample } from "./tabs"

export interface ComponentSample {
  /** As in the catalog. */
  readonly componentId: string
  readonly Sample: ComponentType
}

/**
 * What the Component view can show, in its order. To add a component, add its
 * file and a line here.
 */
export const samples: ReadonlyArray<ComponentSample> = [
  { componentId: "button", Sample: ButtonSample },
  { componentId: "input", Sample: InputSample },
  { componentId: "card", Sample: CardSample },
  { componentId: "badge", Sample: BadgeSample },
  { componentId: "select", Sample: SelectSample },
  { componentId: "dialog", Sample: DialogSample },
  { componentId: "tabs", Sample: TabsSample },
  { componentId: "checkbox", Sample: CheckboxSample },
]

export function hasSample(componentId: string | null): boolean {
  return samples.some((sample) => sample.componentId === componentId)
}
