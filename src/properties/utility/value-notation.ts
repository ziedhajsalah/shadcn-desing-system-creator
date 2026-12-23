import { toPixels } from "@/domain/pixels"

/** How a utility writes its values, such as the "8" of `h-8`. */
export interface ValueNotation<TValue> {
  /** Null for a value that no control can show, such as the "fit" of `h-fit`. */
  readonly read: (text: string) => TValue | null
  readonly write: (value: TValue) => string
}

/** The pixels of a value such as "[30px]" or "[2rem]". Null for any other. */
export function readBracketPixels(text: string): number | null {
  const length = /^\[(.*)\]$/.exec(text)?.[1]
  const pixels = length === undefined ? null : toPixels(length)
  return pixels !== null && pixels >= 0 ? pixels : null
}

export function writeBracketPixels(pixels: number): string {
  return `[${pixels}px]`
}

/** "sm/6" is "sm" and "6". Without a slash, the second part is null. */
export function splitAtSlash(text: string): readonly [string, string | null] {
  const [, start = text, end = null] = /^([^/]+)\/(.+)$/.exec(text) ?? []
  return [start, end]
}
