import type * as Badge from "../2026-12/preview/badge"
import type * as Button from "../2026-12/preview/button"
import type * as Card from "../2026-12/preview/card"
import type * as Checkbox from "../2026-12/preview/checkbox"
import type * as Dialog from "../2026-12/preview/dialog"
import type * as Input from "../2026-12/preview/input"
import type * as Select from "../2026-12/preview/select"
import type * as Tabs from "../2026-12/preview/tabs"

/**
 * What our pages can use of each component: what the first version has. They show
 * every version, so every version needs to have all of this. A test checks that,
 * and this stays as it is when there is a new version.
 */
export interface ComponentFiles {
  readonly badge: typeof Badge
  readonly button: typeof Button
  readonly card: typeof Card
  readonly checkbox: typeof Checkbox
  readonly dialog: typeof Dialog
  readonly input: typeof Input
  readonly select: typeof Select
  readonly tabs: typeof Tabs
}
