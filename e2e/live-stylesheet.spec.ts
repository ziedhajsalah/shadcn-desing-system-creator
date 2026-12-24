import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { EditorMessage } from "@/preview/protocol"
import { FIRST_LOAD, openEditor, openOtherClasses } from "./support/editor"
import {
  countNewRules,
  expectWholeStylesheet,
  watchPreviewCss,
} from "./support/preview-css"

// The preview only changes the rules that differ from the edit before. The order
// of the rules decides which one wins, so nothing else may be different from a
// stylesheet with the whole text.

test("after many edits, the preview has the rules of the whole CSS", async ({
  page,
}) => {
  await watchPreviewCss(page)
  const { preview, sample, select, selectPart } = await openEditor(page)
  const html = preview.locator("html")
  const button = sample("button/default/default")
  await expectWholeStylesheet(html)
  await countNewRules(html)

  await selectPart("Button", "Size default")
  const classes = await openOtherClasses(page)
  for (const { typed, css, newRules } of [
    { typed: "h-[41px]", css: { height: "41px" }, newRules: 1 },
    { typed: "h-[42px]", css: { height: "42px" }, newRules: 1 },
    // Tailwind still has the class.
    { typed: "h-[41px]", css: { height: "41px" }, newRules: 0 },
    // With one more for the samples on a device without a mouse.
    {
      typed: "h-[43px] hover:h-[44px]",
      css: { height: "43px" },
      newRules: 3,
    },
    // Two registered variables, and where older browsers get their values from.
    {
      typed: "h-[45px] snap-x snap-mandatory",
      css: { "scroll-snap-type": "x mandatory" },
      newRules: null,
    },
    {
      typed: "h-[46px] shadow-md",
      css: { height: "46px" },
      newRules: null,
    },
  ]) {
    await test.step(typed, async () => {
      await classes.fill(typed)
      for (const [name, value] of Object.entries(css)) {
        await expect(button).toHaveCSS(name, value)
      }
      await expectWholeStylesheet(html)
      const count = await countNewRules(html)
      if (newRules !== null) expect(count).toBe(newRules)
    })
  }

  // This writes all CSS again, in which the old classes are gone.
  await select("Shadows")
  const panel = page.getByRole("region", { name: "Shadows", exact: true })
  await panel.getByRole("button", { name: /^md/ }).click()
  const shadow = await readShadow(button)
  await panel.getByRole("slider", { name: "Blur" }).press("ArrowRight")
  await expect.poll(() => readShadow(button)).not.toBe(shadow)
  await expectWholeStylesheet(html)

  const undo = page.getByRole("button", { name: "Undo" })
  await undo.click()
  await expect.poll(() => readShadow(button)).toBe(shadow)
  await expectWholeStylesheet(html)
  while ((await undo.getAttribute("aria-disabled")) !== "true") {
    await undo.click()
  }
  await expect(button).toHaveCSS("height", "32px")
  await expectWholeStylesheet(html)
})

test.describe("the preview page on its own", () => {
  const reset = "@layer base, utilities;"
  const layer = (...rules: ReadonlyArray<string>) =>
    `@layer utilities {\n${rules.join("\n")}\n}`
  const small = ".sr-only { height: 1px; }"
  const large = ".sr-only { height: 2px; }"
  const moving = ".sr-only { animation: move 1s; }"
  const move = "@keyframes move { to { opacity: 0; } }"
  const width = `@property --w { syntax: "<length>"; inherits: false; initial-value: 3px; }`

  // Each one comes after the one before it.
  for (const [name, steps] of [
    [
      "in a layer",
      [
        [reset, layer(small)],
        [reset, layer(small, large)],
      ],
    ],
    ["that goes", [[layer(small, large)], [layer(small)], [layer()]]],
    ["in another order", [[layer(small, large)], [layer(large, small)]]],
    [
      "that is an animation",
      [[layer(small)], [layer(small, moving), move], [layer(small), move]],
    ],
    [
      "that registers a variable",
      [[small], [width, small, ".sr-only { width: var(--w); }"], [small]],
    ],
    [
      "that the browser does not know",
      [
        [layer(small)],
        [layer(".a::unknown { top: 0; }", small)],
        [layer(".a::unknown { top: 0; }", large, small)],
        [layer(small, large)],
      ],
    ],
    [
      "with brackets in its name",
      [[small], [`.\\[content\\:\\"\\}\\"\\] { content: "}"; }`, small]],
    ],
  ] as const) {
    test(`shows a rule ${name}`, async ({ page }) => {
      await watchPreviewCss(page)
      await openPreviewPage(page)
      const html = page.locator("html")
      for (const rules of steps) {
        await showCss(page, rules.join("\n"))
        await expectWholeStylesheet(html)
      }
    })
  }
})

/** Alone in a window, the page is its own parent and gets its own messages. */
async function openPreviewPage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.addEventListener("message", ({ data }) => {
      if (data?.message?.type === "ready") document.title = "ready"
    })
  })
  await page.goto("/preview")
  await expect(page).toHaveTitle("ready", { timeout: FIRST_LOAD })
}

/** Sends CSS as the editor does. */
async function showCss(page: Page, css: string): Promise<void> {
  await page.evaluate(
    async ({ text, version }) => {
      // This listener comes after the one of the page.
      const shown = new Promise((resolve) => {
        window.addEventListener("message", resolve, { once: true })
      })
      const message: EditorMessage = {
        type: "components",
        catalogVersion: version,
        iconLibrary: "lucide",
        css: text,
        rules: {},
      }
      window.postMessage({ designPreviewFrom: "editor", message })
      await shown
    },
    { text: css, version: currentCatalog.version }
  )
}

function readShadow(element: Locator): Promise<string> {
  return element.evaluate((one) => getComputedStyle(one).boxShadow)
}
