import { Inflate } from "fflate"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

/**
 * fflate expands everything it is given before it returns, and one byte can
 * become 1,032. Small steps let us stop at most 66 KB past the limit.
 */
const STEP_BYTES = 64

/**
 * Decompresses raw deflate data, and stops as soon as the output is larger than
 * `maxBytes`. A small link could otherwise expand to gigabytes.
 */
export function inflateUpTo(
  maxBytes: number,
  data: Uint8Array
): Result<Uint8Array, "too-large" | "damaged"> {
  const output = new Uint8Array(maxBytes)
  let size = 0
  const stream = new Inflate((chunk) => {
    if (size + chunk.length <= maxBytes) output.set(chunk, size)
    size += chunk.length
  })

  try {
    let start = 0
    while (start < data.length && size <= maxBytes) {
      const end = start + STEP_BYTES
      stream.push(data.subarray(start, end), end >= data.length)
      start = end
    }
  } catch {
    return fail("damaged")
  }
  return size > maxBytes ? fail("too-large") : ok(output.subarray(0, size))
}
