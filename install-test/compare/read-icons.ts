import type { ComparedComponent } from "./component"
import type { PageStyles } from "./read-styles"
import type { SamplePage } from "./sample-page"

/** An icon of an example, as the browser draws it. */
export interface ShownIcon {
  /** The example that it is in. */
  readonly sample: string
  readonly shapes: string
  readonly width: string
  readonly height: string
  readonly strokeWidth: string
  readonly color: string
}

/** All icons in the examples of a page, in their order. */
export function readIcons({ html }: SamplePage): Promise<Array<ShownIcon>> {
  return html.evaluate((root) =>
    [...root.querySelectorAll("[data-sample] svg")].map((icon) => {
      const { width, height, strokeWidth, color } = getComputedStyle(icon)
      const sample = icon.closest("[data-sample]")?.getAttribute("data-sample")
      return {
        sample: sample ?? "",
        shapes: icon.innerHTML,
        ...{ width, height, strokeWidth, color },
      }
    })
  )
}

const PROPERTIES = [
  "shapes",
  "width",
  "height",
  "strokeWidth",
  "color",
] as const

/**
 * All icons in each sample of a component, to compare like an element. Its computed
 * styles do not say which icon it is.
 */
export async function readIconsOf(
  page: SamplePage,
  { samples }: Pick<ComparedComponent, "samples">
): Promise<PageStyles> {
  const icons = await readIcons(page)
  return {
    properties: PROPERTIES,
    elements: samples.map((sample) => {
      const inSample = icons.filter((icon) => icon.sample === sample)
      return {
        sample,
        element: "icons",
        rules: [],
        states: [],
        values: PROPERTIES.map((property) =>
          inSample.map((icon) => icon[property]).join(" and ")
        ),
      }
    }),
  }
}
