import { expect } from "@playwright/test"
import type { ComparedPages } from "./compare-component"

export interface Screen {
  /** For messages. */
  readonly name: string
  /** Of the editor. The preview in it is narrower. */
  readonly width: number
  /** Whether classes such as `md:text-sm` show in the preview. */
  readonly isWide: boolean
  /** The states to compare. Each one takes time, in each component. */
  readonly states: "every state" | "at rest"
}

export const SCREENS: ReadonlyArray<Screen> = [
  { name: "desktop", width: 1700, isWide: true, states: "every state" },
  // No design has a class for both a width and a state, such as `md:hover:h-9`.
  { name: "phone", width: 390, isWide: false, states: "at rest" },
]

/** Where Tailwind's `md:` starts, the widest breakpoint of the class lists. */
const WIDE = 768

/** Both pages get the same size, because classes such as `md:` depend on it. */
export async function showOnScreen(
  { name, width, isWide }: Screen,
  { preview, installed }: Pick<ComparedPages, "preview" | "installed">
): Promise<void> {
  const readSize = () =>
    preview.html.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }))
  await preview.page.setViewportSize({ width, height: 900 })
  await expect
    .poll(async () => (await readSize()).width >= WIDE, {
      message: `the preview is ${isWide ? "wide" : "narrow"} on a ${name}`,
    })
    .toBe(isWide)
  await installed.page.setViewportSize(await readSize())
}
