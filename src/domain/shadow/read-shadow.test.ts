import { describe, expect, it } from "vitest"
import { createRandom } from "@/domain/color/test-colors"
import { formatShadow } from "./format-shadow"
import { readShadow } from "./read-shadow"
import { MAX_LAYERS } from "./shadow"
import type { Shadow } from "./shadow"

function read(text: string): Shadow {
  const shadow = readShadow(text)
  if (!shadow.ok) throw new Error(`${text}: ${shadow.error.message}`)
  return shadow.value
}

function messageFor(text: string): string {
  const shadow = readShadow(text)
  if (shadow.ok) throw new Error(`Expected ${text} to be rejected.`)
  return shadow.error.message
}

it("reads every part of every layer", () => {
  const black = { lightness: 0, chroma: 0, hue: 0 }

  expect(
    read("-1px 2px 3px -4.5px rgb(0 0 0 / 0.1), inset 0 1px #000")
  ).toEqual([
    {
      ...{ x: -1, y: 2, blur: 3, spread: -4.5 },
      color: { ...black, alpha: 0.1 },
      isInset: false,
    },
    {
      ...{ x: 0, y: 1, blur: 0, spread: 0 },
      color: { ...black, alpha: 1 },
      isInset: true,
    },
  ])
})

describe("readShadow reads the same shadow from", () => {
  it.each([
    [
      "every way to write one layer",
      "0 4px 6px 0 oklch(0 0 0 / 10%)",
      [
        "0 4px 6px 0 rgb(0 0 0 / 0.1)",
        "0 4px 6px rgba(0,0,0,.1)",
        "0px 4px 6px 0px rgba(0, 0, 0, 0.1)",
        "0rem 0.25rem 0.375rem rgb(0 0 0/10%)",
        "+0 4PX 6.0px -0px RGB( 0 0 0 / 0.1 )",
        "rgba(0, 0, 0, 0.1) 0px 4px 6px 0px",
        "\n  0 4px\t6px\u00a0oklch(0 0 0 / 10%)  ",
      ],
    ],
    [
      "inset at either end",
      "inset 1px 2px 0 0 oklch(1 0 0)",
      [
        "inset 1px 2px #fff",
        "1px 2px #fff inset",
        "INSET #fff 1px 2px",
        "#fff inset 1px 2px",
        "#fff 1px 2px inset",
      ],
    ],
    [
      "every way to write no shadow",
      "0 0 #0000",
      ["none", " None ", "0 0 #0000"],
    ],
    [
      "more layers",
      "0 1px 0 0 oklch(0 0 0 / 10%), 0 2px 0 0 oklch(0 0 0 / 20%)",
      [
        "0 1px rgba(0, 0, 0, 0.1), 0 2px rgba(0, 0, 0, 0.2)",
        "0 1px rgb(0 0 0/.1),0 2px rgb(0 0 0/.2)",
        "0 1px rgb(0 0 0 / 0.1) ,\n0 2px rgb(0 0 0 / 0.2)",
      ],
    ],
  ])("%s", (_, expected, texts) => {
    for (const text of texts) {
      expect(formatShadow(read(text)), text).toBe(expected)
    }
  })
})

describe("readShadow rejects", () => {
  it.each([
    ["nothing", " ", "Enter a shadow"],
    ["a variable", "var(--shadow-md)", "Write each layer like"],
    ["a variable as a colour", "0 1px var(--primary)", "is not a colour"],
    ["a variable as a length", "0 var(--y) 2px #000", "Write each layer like"],
    ["a variable in a colour", "0 1px rgb(var(--x))", "Write it like rgb"],
    ["an address", "url(https://example.com/a)", "Write each layer like"],
    ["an address as a colour", "0 1px url(//example.com)", "is not a colour"],
    ["a sum", "0 calc(1px + 1px) #000", "Write each layer like"],
    ["a named colour", "0 1px red", `"red" is not a colour`],
    ["a mix", "0 1px color-mix(in oklch,red,blue)", "is not a colour"],
    ["quotes", `0 1px "#000"`, "is not a colour"],
    ["a backslash", "0 1px #000\\", "A hex colour has"],
    ["a comment", "0 1px #000/**/", "A hex colour has"],
    ["a comment between words", "0 1px /**/ #000", "Give each layer one"],
    ["a declaration", "box-shadow: 0 1px #000", "Give each layer one colour"],
    ["more CSS", "0 1px #000; } body {", "Give each layer one colour"],
    ["a semicolon in the middle", "0 1px; #000", `"1px;" is not a length`],
    ["a word after the shadow", "0 1px #000 !important", "one colour"],
    ["no colour", "0 1px 2px", "Give each layer one colour"],
    ["two colours", "0 1px #000 #fff", "Give each layer one colour"],
    ["two insets", "inset 0 1px #000 inset", "Give each layer one colour"],
    ["one length", "1px #000", "Write each layer like"],
    ["five lengths", "0 1px 2px 3px 4px #000", "Write each layer like"],
    ["a colour between lengths", "0 1px #000 2px", "Write each layer like"],
    ["another unit", "0 1em #000", `"1em" is not a length in px or rem`],
    ["a percentage", "0 5% #000", `"5%" is not a length`],
    ["a number without a unit", "0 5 #000", `"5" is not a length`],
    ["a hex code without its #", "0 1px 1e40af", "Give each layer one colour"],
    ["a blur below 0", "0 0 -1px #000", "The third length is the blur"],
    ["a huge length", "0 0 201px #000", `"201px" is too much`],
    ["a huge length below 0", "-13rem 0 #000", `"-13rem" is too much`],
    ["an endless length", `0 ${"9".repeat(400)}px #000`, "is too much"],
    ["an empty layer", "0 1px #000,, 0 1px #000", "Write each layer like"],
    ["a comma at the end", "0 1px #000,", "Write each layer like"],
    ["none in a list", "0 1px #000, none", "Write each layer like"],
    ["a missing bracket", "0 1px rgb(0 0 0", "Write each layer like"],
    ["an extra bracket", "0 1px rgb(0 0 0))", "Write it like rgb"],
    ["brackets around it", "(0 1px #000)", "Write each layer like"],
    ["a name every object has", "0 1px constructor", "is not a colour"],
  ])("%s", (_, text, message) => {
    expect(messageFor(text)).toContain(message)
  })

  it("more layers than anyone needs", () => {
    const layers = (count: number) => Array(count).fill("0 1px #000").join()

    expect(read(layers(MAX_LAYERS))).toHaveLength(MAX_LAYERS)
    expect(messageFor(layers(MAX_LAYERS + 1))).toContain("up to 10 layers")
  })

  it("very long text, quickly and without repeating it", () => {
    const start = performance.now()
    for (const text of [
      `0 ${"1".repeat(1_000_000)}px #000`,
      " ".repeat(1_000_000),
      // Just short enough to be read, and slow for a careless expression.
      ...[" ", ",", "(", ") ", ", (", " )"].map((piece) =>
        `0${piece.repeat(990)})`.slice(0, 1000)
      ),
    ]) {
      expect(messageFor(text).length).toBeLessThan(200)
    }
    expect(performance.now() - start).toBeLessThan(500)
  })
})

it("never leads to text that this app did not format", () => {
  const random = createRandom()
  const pick = (from: ReadonlyArray<string>) =>
    from[Math.floor(random() * from.length)] ?? ""
  const starts = [
    "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    "inset 1.5px -2rem 3px oklch(0.6 0.2 30 / 40%)",
    "rgba(1, 2, 3, 0.5) 0px 4px 8px",
    "0 0 #0000",
  ]
  const pieces = [
    ..."0123456789abcdefpxrem.,/%#();:'\"<{}\\ -+*\n\u0000\u00a0",
    ...["inset", "none", "rgb(", "oklch(", "url(", "var(--x)", "calc(", ", "],
    ...["px", "rem", "1e999px", "#fff", "0 1px #000", ""],
  ]
  const layer =
    /^(inset )?((0|-?\d{1,3}(\.\d{1,2})?px) ){4}oklch\([\d. ]+( \/ [\d.]+%)?\)$/

  let [accepted, rejected] = [0, 0]
  for (let run = 0; run < 50_000; run++) {
    let text = pick(starts)
    for (let change = random() * 3; change > 0; change--) {
      const at = Math.floor(random() * (text.length + 1))
      const removed = Math.floor(random() * 3)
      text = text.slice(0, at) + pick(pieces) + text.slice(at + removed)
    }
    const shadow = readShadow(text)
    if (!shadow.ok) {
      rejected++
      continue
    }
    accepted++
    const written = formatShadow(shadow.value)
    if (written === "0 0 #0000") continue
    for (const part of written.split(", ")) {
      expect(part, text).toMatch(layer)
    }
  }
  expect(accepted).toBeGreaterThan(1000)
  expect(rejected).toBeGreaterThan(2000)
})
