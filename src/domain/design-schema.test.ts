import { expectTypeOf, it } from "vitest"
import type {
  ColorTokenId,
  RuleId,
  SharedTokenId,
  StyleId,
} from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"

/** Copied from section 4 of docs/specs/v1.md, plus `readonly`. */
interface SpecDesignSystem {
  readonly schemaVersion: 1
  readonly name: string
  readonly style: StyleId
  readonly catalogVersion: string
  readonly tokens: {
    readonly shared: Readonly<Partial<Record<SharedTokenId, string>>>
    readonly light: Readonly<Partial<Record<ColorTokenId, string>>>
    readonly dark: Readonly<Partial<Record<ColorTokenId, string>>>
  }
  readonly rules: Readonly<Partial<Record<RuleId, string>>>
}

it("matches the spec (checked by the typecheck script)", () => {
  expectTypeOf<DesignSystem>().toEqualTypeOf<SpecDesignSystem>()
})
