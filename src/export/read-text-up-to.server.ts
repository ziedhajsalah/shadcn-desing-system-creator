/**
 * Reads the text of a request, and stops as soon as there is more than `maxBytes`
 * of it. So the result can be longer than that, but only by one piece as the
 * network brings them.
 */
export async function readTextUpTo(
  maxBytes: number,
  body: ReadableStream<Uint8Array> | null
): Promise<string> {
  const decoder = new TextDecoder()
  let text = ""
  let size = 0
  const reader = body?.getReader()
  while (reader && size <= maxBytes) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    size += value.length
    text += decoder.decode(value, { stream: true })
  }
  // The sender can stop too.
  await reader?.cancel()
  return text
}
