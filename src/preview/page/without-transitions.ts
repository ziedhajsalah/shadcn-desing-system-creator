/**
 * Components have transitions, so they would fade from the old look to the new
 * one. An edit has to show at once.
 */
export function changeWithoutTransitions(page: Document, change: () => void) {
  const elements = findNewClasses(page, change)
  const before = elements.map(({ style }) => style.transitionProperty)
  // An edit can change a hundred buttons. Transitions that never start take much
  // less time than those that start and get cancelled.
  for (const { style } of elements) style.transitionProperty = "none"
  cancelTransitions(page)
  for (const [at, { style }] of elements.entries()) {
    style.transitionProperty = before[at] ?? ""
  }
}

/** The elements that get other classes from the change. */
function findNewClasses(
  page: Document,
  change: () => void
): ReadonlyArray<HTMLElement | SVGElement> {
  // It never calls this: the records are taken before it could.
  const observer = new MutationObserver(() => {})
  observer.observe(page.body, { subtree: true, attributeFilter: ["class"] })
  change()
  const elements = new Set(observer.takeRecords().map(({ target }) => target))
  observer.disconnect()
  return [...elements].filter(
    (element) => element instanceof HTMLElement || element instanceof SVGElement
  )
}

/**
 * The rest: an edit can change an element without giving it other classes, for
 * example when it inherits a colour.
 */
function cancelTransitions(page: Document) {
  // This makes the browser style the page, which starts them.
  let running = findTransitions(page)
  // More than once: when an element gets its final colour, an element inside it
  // that inherits the colour can start a transition of its own.
  while (running.length > 0) {
    for (const transition of running) transition.cancel()
    running = findTransitions(page)
  }
}

function findTransitions(page: Document): Array<Animation> {
  return page
    .getAnimations()
    .filter((animation) => animation instanceof CSSTransition)
}
