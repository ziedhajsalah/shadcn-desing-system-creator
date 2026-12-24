import type { Page } from "@playwright/test"

/**
 * Measures what axe does not: placeholders, icons, the edges of fields, the
 * tracks of sliders, and what shows that something is selected. It measures plain
 * text too, also where something else lies over it.
 *
 * Returns what has less contrast than WCAG AA asks for. Leaves out the preview and
 * everything that is disabled.
 */
export async function findLowContrast(page: Page): Promise<Array<string>> {
  return page.evaluate(() => {
    type Rgb = readonly [number, number, number]
    type Rgba = readonly [number, number, number, number]

    /** What WCAG asks for: of text, and of everything else. */
    const TEXT = 4.5
    const LARGE_TEXT = 3
    const GRAPHICS = 3
    const WHITE: Rgb = [255, 255, 255]
    const FIELDS = [
      "input:not([type=range], [type=checkbox], [data-slot=input-group-control])",
      "textarea",
      "[role=combobox]:not(input)",
      "[role=checkbox]",
      "[data-slot=input-group]",
      "[data-slot=popover-trigger]",
    ].join()
    const SELECTED =
      "[aria-pressed=true], [aria-current=true], [role=tab][aria-selected=true]"

    const canvas = new OffscreenCanvas(1, 1).getContext("2d", {
      willReadFrequently: true,
    })
    if (!canvas) throw new Error("The browser cannot read colours.")
    const context = canvas

    /** Any colour that CSS can hold. */
    function read(color: string): Rgba {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
      return [r, g, b, a / 255]
    }

    function paintOver([r, g, b, a]: Rgba, below: Rgb): Rgb {
      const mix = (top: number, under: number) => top * a + under * (1 - a)
      return [mix(r, below[0]), mix(g, below[1]), mix(b, below[2])]
    }

    /** What the screen shows for a colour on top of an element. */
    function paint(element: Element, color: string): Rgb {
      const layers: Array<CSSStyleDeclaration> = []
      for (let at: Element | null = element; at; at = at.parentElement) {
        layers.unshift(getComputedStyle(at))
      }
      const paintFrom = (index: number, below: Rgb): Rgb => {
        const layer = layers[index]
        if (!layer) return paintOver(read(color), below)
        const own = paintOver(read(layer.backgroundColor), below)
        const [r, g, b] = paintFrom(index + 1, own)
        return paintOver([r, g, b, Number(layer.opacity)], below)
      }
      return paintFrom(0, WHITE)
    }

    function luminance(color: Rgb): number {
      const [r = 0, g = 0, b = 0] = color.map((channel) => {
        const value = channel / 255
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    /** Of a colour with what is behind it, which is the element. */
    function contrastOn(element: Element, color: string): number {
      const [low = 0, high = 0] = [
        luminance(paint(element, color)),
        luminance(paint(element, "transparent")),
      ].sort((a, b) => a - b)
      return (high + 0.05) / (low + 0.05)
    }

    /** Of the fill or the line that tells an element best from what is around it. */
    function shapeContrast(element: Element, style: CSSStyleDeclaration) {
      const around = element.parentElement ?? element
      const isBordered = parseFloat(style.borderTopWidth) > 0
      const colors = [
        style.backgroundColor,
        isBordered ? style.borderTopColor : "transparent",
        getComputedStyle(element, "::before").backgroundColor,
        ...(style.boxShadow.match(/[a-z]+\([^)]+\)/g) ?? []),
      ]
      return Math.max(...colors.map((color) => contrastOn(around, color)))
    }

    const low: Array<string> = []
    for (const element of document.querySelectorAll("body *")) {
      const { width, height } = element.getBoundingClientRect()
      const isShown =
        // What is only for screen readers has 1 px.
        width > 2 &&
        height > 2 &&
        element.checkVisibility({ opacityProperty: true })
      if (!isShown || element.matches("iframe, script, style")) continue
      if (element.closest("[inert], [aria-disabled=true], [data-disabled]")) {
        continue
      }

      const style = getComputedStyle(element)
      const text = [...element.childNodes]
        .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
        .map(({ textContent }) => textContent?.trim())
        .join("")
      const check = (what: string, contrast: number, needed: number) => {
        if (contrast >= needed) return
        const label = element.getAttribute("aria-label") ?? element.textContent
        low.push(
          `${what} ${contrast.toFixed(2)}: ${element.tagName} ${label.slice(0, 40)}`
        )
      }

      const isField = element.matches("input:not([type=range]), textarea")
      if (text || isField) {
        const size = parseFloat(style.fontSize)
        const isLarge =
          size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
        check(
          "text",
          contrastOn(element, style.color),
          isLarge ? LARGE_TEXT : TEXT
        )
      }
      if (element.matches(":placeholder-shown")) {
        const { color } = getComputedStyle(element, "::placeholder")
        check("placeholder", contrastOn(element, color), TEXT)
      }
      if (element.matches("svg")) {
        check("icon", contrastOn(element, style.color), GRAPHICS)
      }
      const around = element.parentElement ?? element
      if (element.matches(FIELDS)) {
        check("edge", contrastOn(around, style.borderTopColor), GRAPHICS)
      }
      if (element.matches("[data-slot=slider-track]")) {
        check("track", shapeContrast(element, style), GRAPHICS)
      }
      if (element.matches("[data-slot=slider-thumb]")) {
        check("thumb", contrastOn(around, style.borderTopColor), GRAPHICS)
      }
      if (element.matches(SELECTED)) {
        check("selected", shapeContrast(element, style), GRAPHICS)
      }
    }
    return low
  })
}
