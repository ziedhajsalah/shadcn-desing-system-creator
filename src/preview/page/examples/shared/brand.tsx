import { FeatherIcon } from "lucide-react"

/** The invented shop that all example pages are about. */
export const SHOP_NAME = "Tindlebrook"

/** The shop's logo. The caller gives it its colours. */
export function Logo({ className }: { readonly className: string }) {
  return (
    <span
      aria-hidden
      className={`grid size-8 shrink-0 place-items-center rounded-lg ${className}`}
    >
      <FeatherIcon className="size-4" />
    </span>
  )
}
