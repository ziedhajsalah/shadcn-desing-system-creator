import { expect, test } from "@playwright/test"
import { APP_NAME } from "@/lib/app-name"
import { collectErrors, waitForHydration } from "./support/hydration"

const routes = [
  { path: "/", heading: APP_NAME, serverRendered: true },
  { path: "/editor", heading: "Editor", serverRendered: false },
  { path: "/preview", heading: "Preview", serverRendered: false },
]

test("the address of the zip has no page", async ({ page }) => {
  const response = await page.goto("/download")

  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { name: "Page not found" })
  ).toBeVisible()
})

for (const { path, heading, serverRendered } of routes) {
  test(`${path} opens without errors`, async ({ page }) => {
    const errors = collectErrors(page)

    const response = await page.goto(path)
    const title = page.getByRole("heading", { level: 1, name: heading })
    await expect(title).toBeVisible()
    await waitForHydration(title)

    expect(response?.status()).toBe(200)
    expect(errors).toEqual([])
  })

  test(`${path} is ${serverRendered ? "" : "not "}server-rendered`, async ({
    request,
  }) => {
    const html = await (await request.get(path)).text()

    expect(html.includes(`${heading}</h1>`)).toBe(serverRendered)
  })
}
