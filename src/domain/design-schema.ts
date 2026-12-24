// "zod/mini" is about 18 KB smaller than "zod" (gzipped). It has no built-in
// error messages, but design-shape-error.ts writes ours anyway.
import * as z from "zod/mini"
import { COLOR_TOKEN_IDS, SHARED_TOKEN_IDS } from "@/domain/catalog"

export const SCHEMA_VERSION = 1

/** Zod drops a "__proto__" key from a record silently. Report it instead. */
const withoutProtoKey = z.unknown().check(
  z.check((payload) => {
    const { value } = payload
    if (
      typeof value === "object" &&
      value !== null &&
      Object.hasOwn(value, "__proto__")
    ) {
      payload.issues.push({
        code: "unrecognized_keys",
        keys: ["__proto__"],
        input: { ...value },
      })
    }
  })
)

/** The new value of each edited item. Items left out keep the style's value. */
function edits<TId extends z.core.$ZodRecordKey>(id: TId) {
  return z.readonly(z.pipe(withoutProtoKey, z.partialRecord(id, z.string())))
}

export const designSystemSchema = z.readonly(
  z.strictObject({
    schemaVersion: z.literal(SCHEMA_VERSION),
    name: z.string(),
    /** The starting style. */
    style: z.string(),
    /** Which copy of shadcn's files the design was built on. */
    catalogVersion: z.string(),
    tokens: z.readonly(
      z.strictObject({
        shared: edits(z.enum(SHARED_TOKEN_IDS)),
        light: edits(z.enum(COLOR_TOKEN_IDS)),
        dark: edits(z.enum(COLOR_TOKEN_IDS)),
      })
    ),
    /** The complete class list of each edited rule. */
    rules: edits(z.templateLiteral(["cn-", z.string()])),
  })
)

/**
 * A user's design. It holds only what differs from the starting style, so a
 * design with no edits is an unedited style.
 */
export type DesignSystem = z.infer<typeof designSystemSchema>
