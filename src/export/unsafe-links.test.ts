import { strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { readDesignFile, writeDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import { respondToDownload } from "@/export/respond-to-download.server"
import { respondToInstall } from "@/export/respond-to-install.server"

/*
 * Links and files that someone made by hand to get code or remote content into the
 * project of the person who installs the design, or copies the files of its zip. To
 * add one, add a line.
 */

const unedited = createDesign(currentCatalog, "nova", "Acme UI")
type Change = Partial<Record<keyof DesignSystem, unknown>>

/** In a part that becomes a JSX attribute, or a string in a TypeScript file. */
const classes = (text: string): Change => ({
  rules: { "cn-select-item-indicator": text },
})
const shared = (id: string, value: string): Change => ({
  tokens: { shared: { [id]: value }, light: {}, dark: {} },
})
const color = (value: string): Change => ({
  tokens: { shared: {}, light: { primary: value }, dark: {} },
})
/** Closes the block of the theme, and loads a picture. */
const CSS_ATTACK = "red;}body{background:url(//example.com/a.png)}a{color:red"

const UNSAFE: ReadonlyArray<[string, Change, code: string, message: string]> = [
  [
    "an event handler after a double quote",
    classes(`x" onClick={()=>alert(1)} title="y`),
    "invalid-value",
    String.raw`Select, Item indicator: "x\"" has a double quote in it`,
  ],
  [
    "an event handler without spaces",
    classes(`x"onClick={alert}title="y`),
    "invalid-value",
    "has a double quote in it",
  ],
  [
    "a backslash that keeps the string open",
    classes("h-8 a\\"),
    "invalid-value",
    "has a backslash in it",
  ],
  [
    "code in a template string",
    classes("${alert(1)}"),
    "invalid-value",
    `has "$" in it`,
  ],
  [
    "a quote as an HTML entity",
    classes("&quot;onClick=x"),
    "invalid-value",
    `has ";" in it`,
  ],
  [
    "CSS after a class",
    classes("[color:red;}body{display:none]"),
    "invalid-value",
    `has ";" in it`,
  ],
  [
    "a picture from another server",
    classes("bg-[url(https://example.com/a.png)]"),
    "invalid-value",
    `uses "url()"`,
  ],
  [
    "a picture without url()",
    classes("bg-[image-set('https://example.com/a.png'_1x)]"),
    "invalid-value",
    `uses "image-set()"`,
  ],
  [
    "a style sheet from another server",
    classes("[@import_'https://example.com/a.css']:h-8"),
    "invalid-value",
    `uses "@import"`,
  ],
  [
    "an invisible character",
    classes("h-8\u200b"),
    "invalid-value",
    "an invisible character",
  ],
  [
    "CSS in a colour",
    color(CSS_ATTACK),
    "invalid-value",
    `The light theme variable "primary" cannot be "red;}body`,
  ],
  [
    "CSS in a length",
    shared("radius", CSS_ATTACK),
    "invalid-value",
    `The shared theme variable "radius" cannot be "red;}body`,
  ],
  [
    "CSS in a font",
    shared("font-sans", CSS_ATTACK),
    "invalid-value",
    `The shared theme variable "font-sans" cannot be "red;}body`,
  ],
  [
    "a font with more CSS after it",
    shared("font-heading", "'Geist Variable', sans-serif; x: url(//a.b)"),
    "invalid-value",
    `The shared theme variable "font-heading" cannot be`,
  ],
  [
    "CSS in a shadow",
    shared("shadow-md", `0 1px ${CSS_ATTACK}`),
    "invalid-value",
    `The shared theme variable "shadow-md" cannot be`,
  ],
  [
    "a comment that hides the rest of the theme",
    shared("shadow-md", "0 1px #000 /*"),
    "invalid-value",
    `The shared theme variable "shadow-md" cannot be`,
  ],
  [
    "code in the name",
    { name: `Acme", "files": [` },
    "invalid-value",
    `A name cannot have " in it`,
  ],
  [
    "a name that ends a comment",
    { name: "Acme */ alert(1)" },
    "invalid-value",
    "A name cannot have * in it",
  ],
  [
    "a long name",
    { name: "x".repeat(61) },
    "invalid-value",
    "A name can have 60 characters",
  ],
  [
    "a name in more than one line",
    { name: "Acme\u2028\u202eUI" },
    "invalid-value",
    "an invisible character",
  ],
  [
    "a rule that shadcn does not have",
    { rules: { "cn-button; x": "h-8" } },
    "unknown-rule",
    `"cn-button; x"`,
  ],
  [
    "a variable that shadcn does not have",
    shared("x; --y", "1rem"),
    "unknown-variable",
    `"x; --y"`,
  ],
  [
    "a style that shadcn does not have",
    { style: "../nova" },
    "unknown-style",
    `"../nova"`,
  ],
]

function pack(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

describe("a link or a file is refused if it has", () => {
  it.each(UNSAFE)("%s", async (_case, change, code, message) => {
    const design = { ...unedited, ...change } as DesignSystem
    const payload = pack(design)
    const error = { code, message: expect.stringContaining(message) }

    expect(unpackDesign(payload, getCatalog)).toEqual({ ok: false, error })
    expect(
      readDesignFile(strToU8(writeDesignFile(design)), getCatalog)
    ).toEqual({ ok: false, error })

    // What `shadcn add` gets. It shows the message of a 404 and stops.
    const response = await respondToInstall(payload, {
      origin: "http://localhost",
      fonts: "changed",
    })
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual(error)

    const zip = await respondToDownload(new Blob([payload]).stream(), "changed")
    expect(zip.status).toBe(400)
    expect(await zip.json()).toEqual(error)
  })
})
