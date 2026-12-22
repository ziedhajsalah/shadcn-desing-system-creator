import { expect } from "@playwright/test"
import { readFile, readdir } from "node:fs/promises"
import { join } from "node:path"
import postcss from "postcss"
import { currentCatalog } from "@/catalog"
import type { ThemeTokens } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { resolveDesign } from "@/domain/resolve-design"
import { test } from "./test"

const design: DesignSystem = {
  ...createDesign(currentCatalog, "nova", "Install test"),
  tokens: {
    shared: {
      radius: "1.25rem",
      spacing: "0.3125rem",
      "shadow-md": "4px 4px 0 0 rgb(255 0 0)",
    },
    light: { primary: "oklch(0.6 0.2 30)" },
    dark: { primary: "oklch(0.8 0.1 200)" },
  },
  rules: {
    "cn-button-size-default": "h-11 gap-2 px-6",
    "cn-card": "rounded-lg bg-card py-4 shadow-md",
  },
}

// One worker for all, so the design is installed once.
test.describe.configure({ mode: "default" })

test.beforeAll(async ({ project, baseURL }) => {
  await project.add(`${baseURL}/r/${toPayload(design)}`)
})

test("installs every component, with nothing left to replace", async ({
  project,
}) => {
  const files = await readFolder(join(project.folder, "src/components/ui"))

  expect([...files.keys()].sort()).toEqual(
    currentCatalog.components.map(({ id }) => `${id}.tsx`).sort()
  )
  for (const [name, source] of files) {
    expect(source, name).not.toMatch(/\bcn-|IconPlaceholder|@\/registry/)
  }
  expect(files.get("button.tsx")).toContain(`default: "h-11 gap-2 px-6"`)
  // The CLI replaces this name only because we left it in the file.
  expect(files.get("card.tsx")).toContain("font-heading")
})

test("puts the whole theme in the project's CSS", async ({ project }) => {
  const { tokens } = resolveDesign(design, currentCatalog)
  const css = await readFile(join(project.folder, "src/index.css"), "utf8")
  const { shared, light, dark } = tokens

  expect(readVariables(css, ":root")).toMatchObject({
    ...light,
    radius: shared.radius,
  })
  expect(readVariables(css, ".dark")).toMatchObject(dark)
  expect(readVariables(css, "inline")).toMatchObject(pickThemeOnly(shared))
})

test("keeps the project's own fonts", async ({ project }) => {
  const [before, after] = await Promise.all(
    [join(import.meta.dirname, "project"), project.folder].map((folder) =>
      readFile(join(folder, "src/index.css"), "utf8")
    )
  )
  const readFonts = (css = "") =>
    Object.entries(readVariables(css, "inline")).filter(([name]) =>
      name.startsWith("font-")
    )

  expect(readFonts(before).length).toBeGreaterThan(0)
  expect(readFonts(after)).toEqual(readFonts(before))
})

test("leaves a project that type-checks", async ({ project }) => {
  await project.runScript("typecheck")
})

test("leaves a project that builds and shows the edits", async ({
  project,
  page,
}) => {
  await project.runScript("build")
  await page.goto(await project.serve())

  const button = page.getByRole("button", { name: "Button", exact: true })
  await expect(button).toHaveCSS("background-color", "oklch(0.6 0.2 30)")
  // h-11 is 11 times the spacing, which is 5px.
  await expect(button).toHaveCSS("height", "55px")
  await expect(button).toHaveCSS("border-radius", "20px")

  const card = page.locator("[data-slot=card]")
  await expect(card).toHaveCSS("box-shadow", /rgb\(255, 0, 0\) 4px 4px 0px 0px/)

  await page.locator("html").evaluate((html) => html.classList.add("dark"))
  await expect(button).toHaveCSS("background-color", "oklch(0.8 0.1 200)")
})

test("explains a damaged link and changes nothing", async ({
  project,
  baseURL,
}) => {
  const source = join(project.folder, "src")
  const before = await readFolder(source)
  const link = `${baseURL}/r/${toPayload(design).slice(0, -10)}`

  await expect(project.add(link)).rejects.toMatchObject({
    code: 1,
    stdout: expect.stringContaining("This link is incomplete or damaged."),
  })
  expect(await readFolder(source)).toEqual(before)
})

function toPayload(from: DesignSystem): string {
  const packed = packDesign(from)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

/** The text of each file, by its path in the folder. */
async function readFolder(folder: string): Promise<Map<string, string>> {
  const entries = await readdir(folder, {
    recursive: true,
    withFileTypes: true,
  })
  const files = entries.filter((entry) => entry.isFile())
  return new Map(
    await Promise.all(
      files.map(async ({ name, parentPath }) => {
        const file = join(parentPath, name)
        const text = await readFile(file, "utf8")
        return [file.slice(folder.length + 1), text] as const
      })
    )
  )
}

/** The CSS variables in a rule, or in the `@theme` with these parameters. */
function readVariables(css: string, block: string): Record<string, string> {
  const variables: Record<string, string> = {}
  const collect = (container: postcss.Container) =>
    container.each((node) => {
      if (node.type === "decl" && node.variable) {
        variables[node.prop.slice(2)] = node.value
      }
    })
  const root = postcss.parse(css)
  root.walkRules((rule) => {
    if (rule.selector === block) collect(rule)
  })
  root.walkAtRules("theme", (theme) => {
    if (theme.params === block) collect(theme)
  })
  return variables
}

function pickThemeOnly(shared: ThemeTokens["shared"]) {
  return Object.fromEntries(
    Object.entries(shared).filter(([id]) => /^(spacing|shadow-)/.test(id))
  )
}
