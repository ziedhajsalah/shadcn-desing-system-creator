/** In milliseconds: long enough to see where the elements are, then out of the way. */
const DURATION = 1000
const FADE = 400

/**
 * Draws a line around elements for a moment. The lines are on a layer of their
 * own, so the elements, their styles and the layout stay as they are.
 *
 * Returns a function that removes them earlier.
 */
export function markElements(
  page: Document,
  elements: ReadonlyArray<Element>
): () => void {
  const layer = page.createElement("div")
  layer.ariaHidden = "true"
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483647",
    overflow: "clip",
    pointerEvents: "none",
  })
  const lines = elements.map((element) => {
    const line = layer.appendChild(page.createElement("div"))
    Object.assign(line.style, {
      position: "absolute",
      borderRadius: getComputedStyle(element).borderRadius,
      // Blue between white, which shows on every colour that a design can have.
      boxShadow: "0 0 0 1px #fff, 0 0 0 3px #2563eb, 0 0 0 4px #fff",
    })
    return { element, line }
  })
  const end = performance.now() + DURATION

  // In every frame, because the page can scroll, and popups move as they open.
  function draw() {
    const timeLeft = end - performance.now()
    if (!layer.isConnected) return
    if (timeLeft <= 0) return layer.remove()

    layer.style.opacity = String(Math.min(timeLeft / FADE, 1))
    const boxes = lines.map(({ element }) => element.getBoundingClientRect())
    lines.forEach(({ line }, index) => {
      const { left, top, width, height } = boxes[index] ?? new DOMRect()
      Object.assign(line.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        // Some are not on the screen, such as those in a closed tab.
        visibility: width > 0 ? "visible" : "hidden",
      })
    })
    requestAnimationFrame(draw)
  }

  page.body.append(layer)
  draw()
  return () => layer.remove()
}
