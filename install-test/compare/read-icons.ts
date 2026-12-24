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
