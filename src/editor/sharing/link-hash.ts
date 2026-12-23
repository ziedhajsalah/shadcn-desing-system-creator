/**
 * The payload in what follows the `#` of an address, or null if nothing does. It
 * is empty when the link has no design in it.
 *
 * Programs change the links in a message. They take the full stop or bracket
 * after a link for a part of it, or add something such as `?utm_source=chat`. A
 * link that was broken over two lines can have a space in it. No payload has
 * such characters, so it is safe to leave them out.
 */
export function readLinkHash(hash: string): string | null {
  if (hash === "") return null
  return /^[\w-]*/.exec(hash.replace(/\s/g, ""))?.[0] ?? ""
}
