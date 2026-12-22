import type { Page } from "@playwright/test"

/** The parts of React's own data that this reads. */
interface Fiber {
  readonly type: unknown
  readonly flags: number
  readonly child: Fiber | null
  readonly sibling: Fiber | null
  readonly alternate: Fiber | null
}

declare global {
  interface Window {
    renderedComponents: Array<string>
  }
}

/**
 * Collects the names of the components that React renders again. It listens where
 * React's developer tools do, so call it before opening the page. The function it
 * returns gives the names since the last time, one for each time it rendered.
 */
export async function watchRenders(
  page: Page
): Promise<() => Promise<Array<string>>> {
  await page.addInitScript(() => {
    const PERFORMED_WORK = 1
    window.renderedComponents = []

    /** Skips what React skipped: a child it left alone is the same object. */
    function collect(fiber: Fiber | null) {
      for (let next = fiber; next; next = next.sibling) {
        const { type, flags, child, alternate } = next
        if (typeof type === "function" && flags & PERFORMED_WORK) {
          window.renderedComponents.push(type.name)
        }
        if (child !== alternate?.child) collect(child)
      }
    }

    Object.defineProperty(window, "__REACT_DEVTOOLS_GLOBAL_HOOK__", {
      value: {
        renderers: new Map(),
        supportsFiber: true,
        inject: () => 1,
        onScheduleFiberRoot() {},
        onCommitFiberUnmount() {},
        onCommitFiberRoot(_id: number, root: { current: Fiber }) {
          collect(root.current)
        },
      },
    })
  })

  return () =>
    page.evaluate(() => {
      const names = window.renderedComponents.sort()
      window.renderedComponents = []
      return names
    })
}
