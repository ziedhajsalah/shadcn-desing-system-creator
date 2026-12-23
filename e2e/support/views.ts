import { expect } from "@playwright/test"
import type { FrameLocator } from "@playwright/test"
import type { PreviewViewId } from "@/preview/views"

/** The main heading of each view. */
const HEADINGS: Record<PreviewViewId, string> = {
  component: "Preview",
  dashboard: "Overview",
  settings: "Settings",
  "sign-in": "Sign in to Tindlebrook",
}

/**
 * Waits until the preview shows a view. It changes a moment after the click, and a
 * test that does not wait can find the components of the view before it.
 */
export async function expectView(
  preview: FrameLocator,
  view: PreviewViewId
): Promise<void> {
  await expect(
    preview.getByRole("heading", { level: 1, name: HEADINGS[view] })
  ).toBeVisible()
}
