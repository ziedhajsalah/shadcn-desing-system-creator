import type { ElementHandle, Page } from "@playwright/test"
import type { ColorScheme } from "@/preview/protocol"

/** A page with samples: the preview, or the page of an installed project. */
export interface SamplePage {
  /** The page in the browser. The samples can be in an iframe on it. */
  readonly page: Page
  /** The document with the samples. */
  readonly html: ElementHandle<Element>
  readonly setColorScheme: (scheme: ColorScheme) => Promise<void>
}
