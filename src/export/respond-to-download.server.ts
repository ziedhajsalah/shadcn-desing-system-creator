import { MAX_PAYLOAD_LENGTH } from "@/domain/link/limits"
import type { FontSelection } from "@/domain/theme-fonts"
import { compileLink } from "@/export/compile-link.server"
import { readTextUpTo } from "@/export/read-text-up-to.server"
import { zipExporter } from "@/export/zip.server"

/**
 * Answers the editor's "Download zip". The body is the payload of a link, because
 * a design that is too long for the install command can also be too long for an
 * address: Node refuses a request with more than 16 KB before its body.
 */
export async function respondToDownload(
  body: ReadableStream<Uint8Array> | null,
  fonts: FontSelection
): Promise<Response> {
  // Of a payload that is too long, this is enough for `compileLink` to say so.
  const payload = await readTextUpTo(MAX_PAYLOAD_LENGTH, body)
  const compiled = await compileLink(payload, fonts)
  if (!compiled.ok) return Response.json(compiled.error, { status: 400 })

  return new Response(await zipExporter.export(compiled.value), {
    headers: { "content-type": "application/zip" },
  })
}
