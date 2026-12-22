import { parse, rgb } from "culori"
import { describe, expect, it } from "vitest"
import type { Color } from "./color"
import { formatColor } from "./format-color"
import { readColor } from "./read-color"
import { createRandom, randomHex } from "./test-colors"

function read(text: string): Color {
  const color = readColor(text)
  if (!color.ok) throw new Error(`${text}: ${color.error.message}`)
  return color.value
}

function messageFor(text: string): string {
  const color = readColor(text)
  if (color.ok) throw new Error(`Expected ${text} to be rejected.`)
  return color.error.message
}

describe("readColor reads the same colour from", () => {
  it.each([
    [
      "every way to write a solid colour",
      "oklch(0.42445 0.18087 265.638)",
      [
        "#1e40af",
        "#1E40AF",
        "#1e40afff",
        "1e40af",
        "rgb(30 64 175)",
        "rgb(30, 64, 175)",
        "rgba(30,64,175,1)",
        "RGB( 30  64\t175 / 100% )",
        "  #1e40af;\n",
      ],
    ],
    [
      "every way to write opacity",
      "oklch(1 0 0 / 10%)",
      [
        "oklch(1 0 0 / 10%)",
        "oklch(1 0 0/.1)",
        "oklch(100% 0% 0deg / 1e-1)",
        "rgba(255, 255, 255, 0.1)",
        "hsla(0, 0%, 100%, 10%)",
        "hsl(0 0% 100% / 0.1)",
        "1 0 0 / 10%",
        "0 0% 100% / 10%",
      ],
    ],
    [
      "short hex codes",
      "oklch(0.44953 0 0 / 80%)",
      ["#555c", "#555555cc", "555555cc", "rgb(85 85 85 / 0.8)"],
    ],
    [
      "oklch with its name, without it, and with percentages",
      "oklch(0.7 0.1 200)",
      [
        "oklch(0.7 0.1 200)",
        "oklch(70% 25% 200deg)",
        "oklch(0.7, 0.1, 200)",
        "0.7 0.1 200",
        "70% 0.1 200",
        "+.7 1e-1 -160",
        "oklch(0.7 0.1 920)",
      ],
    ],
    [
      "hsl with its name and as in older shadcn themes",
      "oklch(0.20792 0.03991 265.727)",
      [
        "hsl(222.2 47.4% 11.2%)",
        "hsl(222.2, 47.4%, 11.2%)",
        "hsl(222.2deg 47.4 11.2)",
        "222.2 47.4% 11.2%",
        "222.2, 47.4%, 11.2%",
      ],
    ],
    [
      "every unit of an angle",
      "oklch(0.7 0.1 180)",
      ["oklch(0.7 0.1 0.5turn)", "oklch(0.7 0.1 200grad)"],
    ],
    [
      "a value without a meaning",
      "oklch(0.5 0 0)",
      ["oklch(0.5 0 none)", "oklch(0.5 none none)", "oklch(0.5 0 214)"],
    ],
  ])("%s", (_, expected, texts) => {
    for (const text of texts) {
      expect(formatColor(read(text)), text).toBe(expected)
    }
  })
})

it("reads values that a conversion tool has rounded badly", () => {
  expect(read("oklch(1.0000000000000002 -1e-17 0)")).toEqual({
    lightness: 1,
    chroma: 0,
    hue: 0,
    alpha: 1,
  })
})

// culori has its own reader, which this one does not use.
it("agrees with culori on random colours in every format", () => {
  const random = createRandom()
  const whole = (max: number) => Math.round(random() * max)
  for (let run = 0; run < 2000; run++) {
    const texts = [
      randomHex(random, 8),
      `rgb(${whole(255)} ${whole(255)} ${whole(255)} / ${whole(100)}%)`,
      `rgba(${whole(255)}, ${whole(255)}, ${whole(255)}, ${random()})`,
      `hsl(${random() * 360} ${whole(100)}% ${whole(100)}% / ${random()})`,
      `oklch(${random()} ${random() * 0.4} ${whole(360)} / ${random()})`,
    ]
    for (const text of texts) {
      const { lightness: l, chroma: c, hue: h, alpha } = read(text)
      const actual = rgb({ mode: "oklch", l, c, h, alpha })
      const expected = rgb(parse(text))
      if (!expected) throw new Error(`culori cannot read ${text}.`)
      expect(actual.r, text).toBeCloseTo(expected.r, 8)
      expect(actual.g, text).toBeCloseTo(expected.g, 8)
      expect(actual.b, text).toBeCloseTo(expected.b, 8)
      expect(actual.alpha, text).toBe(expected.alpha)
    }
  }
})

describe("readColor rejects", () => {
  it.each([
    ["nothing", " ", "Enter a colour"],
    ["a colour name", "Rebecca", '"Rebecca" is not a colour'],
    ["a colour name CSS knows", "red", "not a colour"],
    ["a CSS keyword", "transparent", "not a colour"],
    ["a variable", "var(--primary)", "not a colour"],
    ["an address", "url(https://example.com/a.png)", "not a colour"],
    ["a mix", "color-mix(in oklch, red, blue)", "not a colour"],
    ["another colour function", "lab(50% 20% 30%)", "not a colour"],
    ["an unknown function with hsl's values", "x(222 47% 11%)", "not a colour"],
    ["a name every object has", "constructor(1 0 0)", "not a colour"],
    [
      "a variable inside a function",
      "hsl(var(--primary))",
      "Write it like hsl",
    ],
    ["a sum", "oklch(calc(1 - 0.5) 0 0)", "Write it like oklch"],
    ["a missing bracket", "oklch(0.7 0.1 200", "Write it like oklch"],
    ["too few values", "oklch(0.7 0.1)", "Write it like oklch"],
    ["too many values", "rgb(1 2 3 4)", "Write it like rgb"],
    ["too many old values", "rgb(1, 2, 3, 4, 5)", "Write it like rgb"],
    ["two opacities", "rgb(1 2 3 / 1 / 1)", "Write it like rgb"],
    ["a mix of commas and spaces", "rgb(1, 2 3)", "Write it like rgb"],
    ["an empty value", "rgb(1,,3)", "Write it like rgb"],
    ["an empty opacity", "oklch(1 0 0 / )", "Opacity is missing"],
    ["NaN", "oklch(NaN 0 0)", "Lightness is missing or is not a number"],
    ["infinity", "oklch(0.5 0 Infinity)", "Hue is missing or is not a number"],
    ["a number with a second dot", "oklch(0.5.5 0 0)", "Lightness"],
    ["digits that are not 0 to 9", "oklch(٠.٥ 0 0)", "Lightness"],
    ["a huge lightness", "oklch(1e300 0 0)", "Lightness goes from 0 to 1"],
    ["a huge hue", "oklch(0.5 0.1 1e999)", "Hue is an angle"],
    ["a hue in percent", "oklch(0.5 0.1 50%)", "Hue is an angle"],
    ["a lightness with a unit", "oklch(5deg 0 0)", "Lightness goes from"],
    [
      "a chroma no screen has",
      "oklch(0.5 0.41 0)",
      "Chroma goes from 0 to 0.4",
    ],
    ["a negative chroma", "oklch(0.5 -0.1 0)", "Chroma goes from 0 to 0.4"],
    ["too much red", "rgb(256 0 0)", "Red goes from 0 to 255"],
    ["too much opacity", "rgb(0 0 0 / 101%)", "Opacity goes from 0 to 1"],
    ["5 hex digits", "#12345", "3, 4, 6 or 8 digits"],
    ["a wrong hex digit", "#12345g", "3, 4, 6 or 8 digits"],
    ["two #", "##123456", "3, 4, 6 or 8 digits"],
    ["a short hex code without #", "fff", "not a colour"],
    ["rgb without its name", "30 64 175", "such as rgb(30 64 175)"],
    ["two values", "0.7 0.1", "not a colour"],
    ["words that end like a colour", "a b 11%", "not a colour"],
    ["a declaration", "--primary: #1e40af", "not a colour"],
    ["more CSS after a colour", "oklch(1 0 0); } body {", "Write it like"],
    ["a comment", "#1e40af/**/", "3, 4, 6 or 8 digits"],
  ])("%s", (_, text, message) => {
    expect(messageFor(text)).toContain(message)
  })

  it("very long text, without repeating it", () => {
    const digits = "1".repeat(1_000_000)
    for (const text of [digits, `oklch(0.${digits} 0 0)`, " ".repeat(1e6)]) {
      expect(messageFor(text).length).toBeLessThan(200)
    }
  })
})

it("never leads to text that this app did not format", () => {
  const random = createRandom()
  const pick = (from: ReadonlyArray<string>) =>
    from[Math.floor(random() * from.length)] ?? ""
  const starts = [
    ...["#1e40af", "#1e40af80", "oklch(0.7 0.1 200 / 50%)", "0.7 0.1 200"],
    ...["rgb(30, 64, 175)", "hsl(222.2 47.4% 11.2%)", "222.2 47.4% 11.2%"],
  ]
  const pieces = [
    ..."0123456789abcdefxyz.,/%#();:'\"<{}\\ -+\n\u0000\u00a0",
    ...["oklch(", "hsl(", "rgba(", "none", "deg", "e9", "NaN", "url(", ""],
  ]
  const canonical =
    /^oklch\([01](\.\d{1,5})? 0(\.\d{1,5})? \d{1,3}(\.\d{1,3})?( \/ \d{1,2}(\.\d)?%)?\)$/

  let [accepted, rejected] = [0, 0]
  for (let run = 0; run < 50_000; run++) {
    let text = pick(starts)
    for (let change = random() * 3; change > 0; change--) {
      const at = Math.floor(random() * (text.length + 1))
      const removed = Math.floor(random() * 3)
      text = text.slice(0, at) + pick(pieces) + text.slice(at + removed)
    }
    const color = readColor(text)
    if (!color.ok) {
      rejected++
      continue
    }
    accepted++
    expect(formatColor(color.value), text).toMatch(canonical)
  }
  expect(accepted).toBeGreaterThan(2000)
  expect(rejected).toBeGreaterThan(2000)
})
