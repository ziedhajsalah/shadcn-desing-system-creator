import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import {
  countCompiles,
  FIRST_LOAD,
  openEditor,
  openEditorAt,
  openOtherClasses,
  panelField,
} from "./support/editor"
import { findFont } from "./support/fonts"

const unedited = createDesign(currentCatalog, "nova", "Test")

test.describe("isolation", () => {
  test("the previewed theme does not reach the editor", async ({ page }) => {
    const { sample } = await openEditor(page, {
      ...unedited,
      tokens: {
        shared: { radius: "0rem", spacing: "1rem" },
        light: { background: "oklch(0.9 0.2 145)" },
        dark: {},
      },
    })
    const reset = page.getByRole("button", { name: "Reset light and dark" })

    const outline = sample("button/outline/default")
    await expect(outline).toHaveCSS("background-color", "oklch(0.9 0.2 145)")
    await expect(outline).toHaveCSS("border-radius", "0px")
    await expect(outline).toHaveCSS("height", "128px")

    // The editor's own button has the same variant, in a smaller size.
    await expect(reset).toHaveCSS("background-color", "oklch(1 0 0)")
    await expect(reset).toHaveCSS("border-radius", "8px")
    await expect(reset).toHaveCSS("height", "28px")
  })

  test("the app and the preview do not get each other's stylesheet", async ({
    request,
  }) => {
    const appCss = `href="/src/styles.css"`
    const previewCss = `href="/src/preview/page/page.css"`
    const app = await (await request.get("/editor")).text()
    const preview = await (await request.get("/preview")).text()

    expect(app).toContain(appCss)
    expect(app).not.toContain(previewCss)
    expect(preview).toContain(previewCss)
    expect(preview).not.toContain(appCss)
  })

  test("the preview takes no orders from other websites", async ({
    page,
    context,
    baseURL,
  }) => {
    // Chromium does not let just any website open a page from localhost.
    await context.grantPermissions(["local-network-access"])
    const order = JSON.stringify({
      designPreviewFrom: "editor",
      message: { type: "color-scheme", scheme: "dark" },
    })
    const otherSite = "http://other.localhost/"
    await page.route(otherSite, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `
          <iframe src="${baseURL}/preview" allow="local-network-access *">
          </iframe>
          <script>
            setInterval(() => frames[0].postMessage(${order}, "*"), 10)
          </script>`,
      })
    )
    await page.goto(otherSite)
    const preview = page.frameLocator("iframe")
    await expect(preview.getByRole("heading", { level: 1 })).toBeAttached({
      timeout: FIRST_LOAD,
    })
    await page.waitForTimeout(500)

    await expect(preview.locator("html")).not.toHaveClass("dark")
  })
})

test.describe("a variable change", () => {
  test("shows at once, without a compile", async ({ page }) => {
    const compiles = await countCompiles(page)
    const primary = "oklch(0.6 0.2 30)"
    const { sample } = await openEditorAt(page, "Radius and spacing", {
      ...unedited,
      tokens: { shared: {}, light: { primary }, dark: {} },
    })
    const button = sample("button/default/default")
    await expect(button).toHaveCSS("background-color", primary)
    const compilesBefore = await compiles()

    const radius = await page.evaluate(async () => {
      const slider = document.querySelector<HTMLInputElement>("[type=range]")
      const preview = document.querySelector("iframe")?.contentWindow
      const previewed = preview?.document.querySelector(
        "[data-sample='button/default/default'] > *"
      )
      if (!slider || !previewed) throw new Error("The page is not ready.")

      slider.stepUp()
      slider.dispatchEvent(new Event("input", { bubbles: true }))
      // Messages arrive in order. If the editor waits with the edit, this one is
      // there first.
      await new Promise<void>((resolve) => {
        preview?.addEventListener("message", ({ data }) => {
          if (data === "after the edit") resolve()
        })
        preview?.postMessage("after the edit", "*")
      })
      return getComputedStyle(previewed).borderRadius
    })
    expect(radius).toBe("11px")

    // A colour, too.
    await page.getByRole("button", { name: "Reset all changes" }).click()
    await expect(button).toHaveCSS("background-color", "oklch(0.205 0 0)")

    expect(compilesBefore).toBeGreaterThan(0)
    expect(await compiles()).toBe(compilesBefore)
  })

  test("works for every kind of variable, also shadows", async ({ page }) => {
    const { value: sans } = findFont("lora")
    const { value: mono } = findFont("jetbrains-mono")
    const { value: heading } = findFont("inter")
    const light = "oklch(0.4 0.2 265)"
    const dark = "oklch(0.9 0.2 110)"
    const { sample, setColorScheme } = await openEditor(page, {
      ...unedited,
      tokens: {
        shared: {
          radius: "1rem",
          spacing: "5px",
          "font-sans": sans,
          "font-mono": mono,
          "font-heading": heading,
          "shadow-sm": "0 0 1px 0 oklch(0.1 0 0)",
          "shadow-md": "0 0 2px 0 oklch(0.2 0 0)",
          "shadow-lg": "0 0 3px 0 oklch(0.3 0 0)",
          "shadow-xl": "0 0 4px 0 oklch(0.4 0 0)",
        },
        light: { primary: light },
        dark: { primary: dark },
      },
      rules: {
        "cn-button-size-xs": "shadow-sm",
        "cn-button-size-sm": "shadow-md font-mono",
        "cn-button-size-default": "h-8 shadow-lg",
        "cn-button-size-lg": "shadow-xl font-heading",
      },
    })

    const base = sample("button/default/default")
    await expect(base).toHaveCSS("border-radius", "16px")
    await expect(base).toHaveCSS("height", "40px")
    await expect(base).toHaveCSS("background-color", light)
    for (const [size, font] of [
      ["default", sans],
      ["sm", mono],
      ["lg", heading],
    ] as const) {
      await expect(sample(`button/default/${size}`)).toHaveCSS(
        "font-family",
        // As browsers write it.
        font.replaceAll("'", `"`)
      )
    }
    for (const [size, px] of [
      ["xs", 1],
      ["sm", 2],
      ["default", 3],
      ["lg", 4],
    ] as const) {
      await expect(sample(`button/default/${size}`)).toHaveCSS(
        "box-shadow",
        new RegExp(`oklch\\(0\\.${px} 0 0\\) 0px 0px ${px}px 0px$`)
      )
    }

    await setColorScheme("dark")
    await expect(base).toHaveCSS("background-color", dark)
  })
})

test("a class can recolour a shadow, as in an installed component", async ({
  page,
}) => {
  const { sample } = await openEditor(page, {
    ...unedited,
    tokens: {
      shared: { "shadow-md": "0 4px 6px 0 rgb(1 1 1), 0 2px 4px 0 rgb(2 2 2)" },
      light: {},
      dark: {},
    },
    rules: { "cn-button-size-default": "h-8 shadow-md shadow-[#ff0000]" },
  })

  // Tailwind mixes the colour in oklab. This is #ff0000.
  const red = "oklab(0.627966 0.22488 0.125859)"
  await expect
    .poll(() =>
      sample("button/default/default").evaluate(
        (button) => getComputedStyle(button).boxShadow
      )
    )
    .toMatch(`${red} 0px 4px 6px 0px, ${red} 0px 2px 4px 0px`)
})

test.describe("a rule change", () => {
  test("shows in the preview", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    await selectPart("Button", "Size lg")
    await (await openOtherClasses(page)).fill("h-14 px-8")

    await expect(sample("button/default/lg")).toHaveCSS("height", "56px")
    await expect(sample("button/default/default")).toHaveCSS("height", "32px")
  })

  // If the build kept a stylesheet from the worker, only these would notice.
  test("can use what shadcn adds to Tailwind", async ({ page }) => {
    const { sample } = await openEditor(page, {
      ...unedited,
      rules: { "cn-button": "no-scrollbar animate-in" },
    })
    const button = sample("button/default/default")

    await expect(button).toHaveCSS("scrollbar-width", "none")
    await expect(button).toHaveCSS("animation-name", "enter")
  })

  test("does not beat the component's own classes", async ({ page }) => {
    // Button has inline-flex and whitespace-nowrap beside its base rule.
    const { sample } = await openEditor(page, {
      ...unedited,
      rules: { "cn-button": "block whitespace-pre underline" },
    })
    const button = sample("button/default/default")

    await expect(button).toHaveCSS("text-decoration-line", "underline")
    await expect(button).toHaveCSS("display", "inline-flex")
    await expect(button).toHaveCSS("white-space", "nowrap")
  })

  // Button has justify-center and transition-all beside its base rule. Classes
  // of a size or a variant come after those in the same list.
  test("beats the component's own classes from a later rule", async ({
    page,
  }) => {
    const { sample, selectPart } = await openEditor(page)
    const large = sample("button/ghost/lg")
    await expect(large).toHaveCSS("justify-content", "center")

    await selectPart("Button", "Size lg")
    await (await openOtherClasses(page)).fill("h-14 w-60 justify-start")
    await expect(large).toHaveCSS("height", "56px")
    await expect(large).not.toHaveCSS("justify-content", "center")

    await selectPart("Button", "Variant ghost")
    await (await openOtherClasses(page)).fill("transition-colors")
    await expect(large).not.toHaveCSS("transition-property", "all")
    await expect(sample("button/ghost/default")).toHaveCSS(
      "justify-content",
      "center"
    )
  })

  test("shows at once, although buttons have transitions", async ({ page }) => {
    const { preview, sample, selectPart, setColorScheme } =
      await openEditor(page)
    await selectPart("Button", "Size lg")
    await (await openOtherClasses(page)).fill("h-14 duration-[10s]")
    await expect(sample("button/default/lg")).toHaveCSS("height", "56px")

    await (await openOtherClasses(page)).fill("h-20 duration-[10s]")
    await expect(sample("button/default/lg")).toHaveCSS("height", "80px")
    await setColorScheme("dark")
    expect(
      await preview
        .locator("html")
        .evaluate(({ ownerDocument }) => ownerDocument.getAnimations().length)
    ).toBe(0)
  })

  // Starting them and cancelling them again takes longer than the edit itself.
  test("does not even start transitions, and leaves them on", async ({
    page,
  }) => {
    const { preview, sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await expect(button).toHaveCSS("transition-property", "all")
    await selectPart("Button", "Base")
    const classes = await openOtherClasses(page)
    const html = preview.locator("html")
    await html.evaluate(({ dataset, ownerDocument }) => {
      dataset.started = "0"
      ownerDocument.addEventListener("transitionrun", () => {
        dataset.started = String(Number(dataset.started) + 1)
      })
    })

    await classes.fill("rounded-lg tracking-[3px]")
    await expect(button).toHaveCSS("letter-spacing", "3px")
    // The browser sends the events with the next frame.
    await html.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
    )
    await expect(html).toHaveAttribute("data-started", "0")
    await expect(button).toHaveCSS("transition-property", "all")
  })

  test("never goes back to an older edit", async ({ page }) => {
    const { selectPart } = await openEditor(page, {
      ...unedited,
      rules: { "cn-button-size-default": "h-1" },
    })
    await selectPart("Button", "Size default")
    await openOtherClasses(page)

    const heights = await page.evaluate(async () => {
      const classes = document.querySelector("textarea")
      const button = document
        .querySelector("iframe")
        ?.contentDocument?.querySelector(
          `[data-sample="button/default/default"] button`
        )
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value"
      )?.set
      if (!classes || !button || !setValue) throw new Error("Not ready.")

      const seen: Array<number> = []
      const look = () =>
        seen.push(Number.parseFloat(getComputedStyle(button).height))
      // Two edits per frame: faster than they can be compiled.
      for (let height = 2; height <= 80; height++) {
        setValue.call(classes, `h-${height}`)
        classes.dispatchEvent(new Event("input", { bubbles: true }))
        if (height % 2 === 0) await new Promise(requestAnimationFrame)
        look()
      }
      for (let wait = 0; wait < 120 && seen.at(-1) !== 320; wait++) {
        await new Promise(requestAnimationFrame)
        look()
      }
      return seen
    })

    expect(heights).toEqual([...heights].sort((a, b) => a - b))
    expect(heights.at(-1)).toBe(320)
  })
})

test.describe("a class that does not work", () => {
  test("is reported, and the preview keeps the last good look", async ({
    page,
  }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    const classes = await openOtherClasses(page)
    await classes.fill("h-14")
    await expect(button).toHaveCSS("height", "56px")

    await classes.fill("h-20 rounded-hug")
    await expect(page.getByRole("alert")).toContainText(
      `Button, Size lg: Tailwind does not know the class "rounded-hug".`
    )
    await expect(classes).toHaveAttribute("aria-invalid", "true")
    await expect(button).toHaveCSS("height", "56px")

    await classes.fill("h-20 rounded-lg")
    await expect(button).toHaveCSS("height", "80px")
    await expect(page.getByRole("alert")).toBeEmpty()
    await expect(classes).toHaveAttribute("aria-invalid", "false")
  })

  test("stays visible, and leads to the part to fix", async ({ page }) => {
    const { select, selectPart } = await openEditor(page)
    await selectPart("Button", "Size lg")
    await (await openOtherClasses(page)).fill("rounded-hug")
    await select("Card")

    await expect(await openOtherClasses(page)).toHaveAttribute(
      "aria-invalid",
      "false"
    )
    await expect(page.getByRole("alert")).toContainText("Button, Size lg:")
    await page.getByRole("button", { name: "Go to Size lg" }).click()

    // The field is open, because that is where the problem is.
    await expect(panelField(page, "Other classes")).toHaveValue("rounded-hug")
    await page.keyboard.press("Tab")
    await expect(
      page.getByRole("button", { name: "Reset all parts" })
    ).toBeFocused()
  })
})

test("a preview that reloads shows the design again", async ({ page }) => {
  const primary = "oklch(0.9 0.15 195)"
  const design: DesignSystem = {
    ...unedited,
    tokens: { shared: {}, light: {}, dark: { primary } },
    rules: { "cn-button-size-default": "h-14" },
  }
  const { preview, sample, setColorScheme } = await openEditor(page, design)
  await setColorScheme("dark")
  await sample("button/default/default").evaluate((button) => {
    button.id = "before-reload"
  })
  await preview.locator("html").evaluate(() => window.location.reload())

  await expect(preview.locator("#before-reload")).toHaveCount(0)
  const button = sample("button/default/default")
  await expect(button).toHaveCSS("height", "56px")
  await expect(button).toHaveCSS("background-color", primary)
})
