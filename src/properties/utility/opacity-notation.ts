import { fractionToPercent } from "./percent"

/** In percent. "80", "[80%]" and "[0.8]" are the same. */
export function readOpacity(text: string): number | null {
  const [, step, inBrackets, sign] =
    /^(?:(\d+(?:\.\d+)?)|\[(\d*\.?\d+)(%?)\])$/.exec(text) ?? []

  if (step !== undefined) {
    return isOpacityStep(Number(step)) ? inRange(Number(step)) : null
  }
  if (inBrackets === undefined) return null
  const number = Number(inBrackets)
  return inRange(sign === "%" ? number : fractionToPercent(number))
}

export function writeOpacity(percent: number): string {
  return isOpacityStep(percent) ? String(percent) : `[${percent}%]`
}

/** Tailwind knows `opacity-2.5` and `bg-black/33.25`, but not `opacity-33.3`. */
function isOpacityStep(percent: number): boolean {
  return Number.isInteger(percent * 4)
}

function inRange(percent: number): number | null {
  return percent <= 100 ? percent : null
}
