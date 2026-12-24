import type { Locator, Page } from "@playwright/test"
import { waitForAnimations } from "./animations"

interface Box {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

interface FocusStop {
  /** For the message of a test that fails. */
  readonly name: string
  readonly box: Box
}

/** A focus ring is drawn around a control, so look a bit further than its edge. */
const RING = 5

/** More than the longest way through the editor, without the preview. */
const MAX_PRESSES = 150

type Key = "Tab" | "Shift+Tab" | "ArrowDown"

/**
 * Presses a key until an element has the focus, and returns the names of the
 * elements on the way that do not show that they have it.
 *
 * It takes a picture of each element with the focus and one without it. In enough
 * places to go around the element once, the two must differ by the 3:1 that WCAG
 * asks for. The window has to be tall enough that nothing scrolls.
 */
export async function findInvisibleFocus(
  page: Page,
  key: Key,
  end: Locator
): Promise<Array<string>> {
  const invisible: Array<string> = []
  await waitForAnimations(page.locator("html"))
  for await (const { name, box } of stopsUntil(page, key, end)) {
    const picture = await takePicture(page, box)
    // Two steps, because the next element can lie over this one.
    await page.keyboard.press(key)
    await page.keyboard.press(key)
    const without = await takePicture(page, box)
    await page.keyboard.press(BACK[key])
    await page.keyboard.press(BACK[key])
    if (!(await isRingBetween(page, picture, without, box))) {
      invisible.push(name)
    }
  }
  return invisible
}

/**
 * Presses a key until an element has the focus, and returns the names of the
 * elements on the way that something else covers while they have it, such as a bar
 * that stays in view.
 */
export async function findCoveredFocus(
  page: Page,
  key: Key,
  end: Locator
): Promise<Array<string>> {
  const covered: Array<string> = []
  for await (const { name } of stopsUntil(page, key, end)) {
    if (await isCovered(page)) covered.push(name)
  }
  return covered
}

const BACK: Record<Key, string> = {
  Tab: "Shift+Tab",
  "Shift+Tab": "Tab",
  ArrowDown: "ArrowUp",
}

/** Everything that gets the focus, up to and with an element. */
async function* stopsUntil(
  page: Page,
  key: Key,
  end: Locator
): AsyncGenerator<FocusStop> {
  // In a list with a search field, the field keeps the focus.
  const isEnd = end.and(page.locator(":focus, [data-highlighted]"))
  for (let press = 0; press < MAX_PRESSES; press++) {
    await page.keyboard.press(key)
    const stop = await readFocus(page)
    if (stop) yield stop
    if ((await isEnd.count()) > 0) return
  }
  throw new Error(`${key} does not get to ${end}.`)
}

/** Null when the page itself has the focus. */
async function readFocus(page: Page): Promise<FocusStop | null> {
  return page.evaluate(() => {
    const focused = document.activeElement
    const item = focused?.getAttribute("aria-activedescendant")
    const element = item ? document.getElementById(item) : focused
    if (!element || element === document.body) return null
    const { x, y, width, height } = boxOfRing(element)
    const labels = (element as HTMLInputElement).labels
    const name =
      element.getAttribute("aria-label") ||
      labels?.[0]?.textContent ||
      element.textContent
    return {
      name: `${element.tagName.toLowerCase()} ${name.trim()}`,
      box: { x, y, width, height },
    }

    /** A link that covers its card has the ring around the card. */
    function boxOfRing(control: Element): Box {
      const box = control.getBoundingClientRect()
      const cover = getComputedStyle(control, "::after")
      const card = (control as HTMLElement).offsetParent
      if (
        cover.boxShadow === "none" ||
        cover.position !== "absolute" ||
        !card
      ) {
        return box
      }
      const { x: left, y: top } = card.getBoundingClientRect()
      return {
        x: left + parseFloat(cover.left),
        y: top + parseFloat(cover.top),
        width: parseFloat(cover.width),
        height: parseFloat(cover.height),
      }
    }
  })
}

async function takePicture(page: Page, box: Box): Promise<string> {
  const x = Math.max(0, Math.floor(box.x - RING))
  const y = Math.max(0, Math.floor(box.y - RING))
  const picture = await page.screenshot({
    animations: "disabled",
    clip: {
      x,
      y,
      width: Math.ceil(box.x + box.width + RING) - x,
      height: Math.ceil(box.y + box.height + RING) - y,
    },
  })
  return picture.toString("base64")
}

async function isRingBetween(
  page: Page,
  one: string,
  other: string,
  { width, height }: Box
): Promise<boolean> {
  const changed = await page.evaluate(
    async (pictures) => {
      const [first, second] = await Promise.all(pictures.map(readLuminance))
      if (!first || !second) throw new Error("There are two pictures.")
      return first.filter((luminance, index) => {
        const [low = 0, high = 0] = [luminance, second[index] ?? 0].sort(
          (a, b) => a - b
        )
        return (high + 0.05) / (low + 0.05) >= 3
      }).length

      /** For each pixel, as WCAG defines it. */
      async function readLuminance(base64: string): Promise<Array<number>> {
        const image = await fetch(`data:image/png;base64,${base64}`)
        const bitmap = await createImageBitmap(await image.blob())
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
        const context = canvas.getContext("2d")
        if (!context) throw new Error("The browser cannot read pictures.")
        context.drawImage(bitmap, 0, 0)
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
        const linear = (index: number) => {
          const value = (data[index] ?? 0) / 255
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4
        }
        return Array.from(
          { length: data.length / 4 },
          (_, pixel) =>
            0.2126 * linear(pixel * 4) +
            0.7152 * linear(pixel * 4 + 1) +
            0.0722 * linear(pixel * 4 + 2)
        )
      }
    },
    [one, other]
  )
  // Not quite all the way, because the corners are round.
  return changed >= 0.9 * 2 * (width + height)
}

/** Looks at the middle of each side of the element with the focus. */
async function isCovered(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    // The part that people see: the thumb of a slider, or a field with its unit.
    const shown = document.activeElement?.closest(
      "[data-slot=slider-thumb], [data-slot=input-group], :focus"
    )
    if (!shown) return false
    const { left, right, top, bottom } = shown.getBoundingClientRect()
    const [middle, center] = [(left + right) / 2, (top + bottom) / 2]
    return [
      [middle, top + 2],
      [middle, bottom - 2],
      [left + 2, center],
      [right - 2, center],
    ].some(([x = 0, y = 0]) => {
      const above = document
        .elementsFromPoint(x, y)
        // A tooltip is gone after the next key.
        .find(
          (element) =>
            !element
              .closest("[data-base-ui-portal]")
              ?.querySelector("[data-slot=tooltip-content]")
        )
      return !above || !(shown.contains(above) || above.contains(shown))
    })
  })
}
