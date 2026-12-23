import type { Locator } from "@playwright/test"

/**
 * Waits until nothing in an element is animated. Something that is still opening
 * moves, and has less contrast than later.
 */
export async function waitForAnimations(element: Locator): Promise<void> {
  await element.evaluate(async (root) => {
    const findRunning = () =>
      root
        .getAnimations({ subtree: true })
        .filter(({ playState }) => playState === "running")

    // More than once, and without `Promise.all`: another animation can take the
    // place of one, and then `finished` of the first is rejected.
    let running = findRunning()
    while (running.length > 0) {
      await Promise.allSettled(running.map(({ finished }) => finished))
      running = findRunning()
    }
  })
}
