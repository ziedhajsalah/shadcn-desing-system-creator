/**
 * Whether a theme variable needs a compile to show.
 *
 * Tailwind writes the value of a shadow into every class that uses it, so that a
 * class such as `shadow-red-500` can replace its colour. All other variables are
 * CSS variables, which the preview page sets without a compile.
 */
export function needsCompile(tokenId: string): boolean {
  return tokenId.startsWith("shadow-")
}
