import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { Catalog, ColorTokenId, FontTokenId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { colorToken, fontToken, lengthToken } from "@/domain/design-token"
import type { DesignToken } from "@/domain/design-token"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { resolveDesign } from "@/domain/resolve-design"

/** The variables that Figma can have. It has none for shadows. */
export type FigmaTokenId = ColorTokenId | SharedId
type SharedId = "radius" | "spacing" | FontTokenId

export interface TokenFile {
  /** Such as "Light.tokens.json". */
  readonly name: string
  readonly content: string
}

export interface FigmaTokens {
  /** Light, then dark. */
  readonly files: ReadonlyArray<TokenFile>
  /** What is in neither file, because Figma has nothing for its value. */
  readonly leftOut: ReadonlyArray<FigmaTokenId>
}

/**
 * Writes the theme of a design as two files that Figma imports together, as the
 * two modes of one collection of variables. The appendix of docs/specs/v1.md
 * says what Figma imports.
 *
 * Throws if the design was made with another catalog.
 */
export function figmaTokens(
  design: DesignSystem,
  catalog: Catalog
): FigmaTokens {
  const variables = readVariables(design, catalog)
  // Figma makes variables only of what is in both files.
  const complete = variables.filter(isComplete)

  return {
    files: [
      writeFile(
        "Light",
        complete.map(({ path, light }) => [path, light])
      ),
      writeFile(
        "Dark",
        complete.map(({ path, dark }) => [path, dark])
      ),
    ],
    leftOut: variables
      .filter((variable) => !isComplete(variable))
      .map(({ id }) => id),
  }
}

/**
 * The name of a variable, after the name of its group if it has one. Figma shows
 * "color/primary". With a dash, it is the name in the project's CSS.
 */
type TokenPath = readonly [string] | readonly [string, string]

interface Variable<TToken = DesignToken | null> {
  readonly id: FigmaTokenId
  readonly path: TokenPath
  readonly light: TToken
  readonly dark: TToken
}

function isComplete(variable: Variable): variable is Variable<DesignToken> {
  return variable.light !== null && variable.dark !== null
}

function readVariables(
  design: DesignSystem,
  catalog: Catalog
): Array<Variable> {
  const { shared, light, dark } = resolveDesign(design, catalog).tokens
  const body = shared["font-sans"]
  const heading = shared["font-heading"]
  const font = (value: string) => fontToken(value, catalog.fonts)

  return [
    ...COLOR_TOKEN_IDS.map((id): Variable => ({
      id,
      path: ["color", id],
      light: colorToken(light[id]),
      dark: colorToken(dark[id]),
    })),
    sameInBoth("radius", ["radius"], lengthToken(shared.radius)),
    sameInBoth("spacing", ["spacing"], lengthToken(shared.spacing)),
    sameInBoth("font-sans", ["font", "sans"], font(body)),
    sameInBoth(
      "font-heading",
      ["font", "heading"],
      font(heading === SAME_AS_BODY ? body : heading)
    ),
    sameInBoth("font-mono", ["font", "mono"], font(shared["font-mono"])),
  ]
}

function sameInBoth(
  id: SharedId,
  path: TokenPath,
  token: DesignToken | null
): Variable {
  return { id, path, light: token, dark: token }
}

function writeFile(
  mode: string,
  tokens: ReadonlyArray<readonly [TokenPath, DesignToken]>
): TokenFile {
  const content: Record<string, object> = {}
  for (const [[first, second], token] of tokens) {
    content[first] =
      second === undefined ? token : { ...content[first], [second]: token }
  }
  // Figma's own files give the mode its name here and in the name of the file.
  content.$extensions = { "com.figma.modeName": mode }
  return {
    name: `${mode}.tokens.json`,
    content: `${JSON.stringify(content, null, 2)}\n`,
  }
}
