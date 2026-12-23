import { getCatalog } from "@/catalog"
import { FONT_TOKEN_IDS } from "@/domain/catalog"
import { fontItem } from "@/export/font-item.server"
import type { FontUse } from "@/export/font-item.server"

/** Where the CLI finds the item of a font. The route is `/r/fonts/…`. */
export function fontAddress(
  origin: string,
  catalogVersion: string,
  { token, font }: FontUse
): string {
  return `${origin}/r/fonts/${catalogVersion}/${token}/${font.id}`
}

/**
 * Answers the CLI when it asks for a font of a design. Every part of the address
 * has to be one that we know, and none of it is in the answer.
 */
export function respondToFont(
  catalogVersion: string,
  tokenId: string,
  fontId: string
): Response {
  const token = FONT_TOKEN_IDS.find((id) => id === tokenId)
  const font = getCatalog(catalogVersion)?.fonts.find(({ id }) => id === fontId)

  // A status for which the CLI shows our message: see `respondToInstall`.
  if (!token || !font) {
    return Response.json({ message: "There is no such font." }, { status: 404 })
  }
  return Response.json(fontItem({ token, font }))
}
