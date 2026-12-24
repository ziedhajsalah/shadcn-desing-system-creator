import {
  CustomersSymbol,
  OrdersSymbol,
  OverviewSymbol,
  ProductsSymbol,
  ReportsSymbol,
  SettingsSymbol,
} from "../../icons"
import { Logo, SHOP_NAME } from "../shared/brand"

const LINKS = [
  { label: "Overview", Icon: OverviewSymbol, isCurrent: true },
  { label: "Orders", Icon: OrdersSymbol },
  { label: "Products", Icon: ProductsSymbol },
  { label: "Customers", Icon: CustomersSymbol },
  { label: "Reports", Icon: ReportsSymbol },
  { label: "Settings", Icon: SettingsSymbol },
]

/**
 * Shows all sidebar colours. It shrinks to its icons when there is little room,
 * instead of going away, so that its colours can always be judged.
 */
export function Sidebar() {
  return (
    <aside
      aria-label="Sidebar"
      className="sticky top-0 flex h-dvh w-14 shrink-0 flex-col gap-4 border-r border-sidebar-border bg-sidebar p-3 text-sm text-sidebar-foreground lg:w-56"
    >
      <p className="flex items-center gap-2 font-heading font-semibold">
        <Logo className="bg-sidebar-primary text-sidebar-primary-foreground" />
        <span className="max-lg:sr-only">{SHOP_NAME}</span>
      </p>

      <nav aria-label="Main" className="flex-1">
        <ul className="grid gap-1">
          {LINKS.map(({ label, Icon, isCurrent }) => (
            <li key={label}>
              <a
                href="#"
                aria-current={isCurrent ? "page" : undefined}
                className="flex h-8 items-center gap-2 rounded-md px-2 ring-sidebar-ring outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground"
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                <span className="max-lg:sr-only">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-2 border-t border-sidebar-border pt-3">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full border border-sidebar-border text-xs font-medium"
        >
          AO
        </span>
        <p className="grid min-w-0 leading-tight max-lg:sr-only">
          <span className="truncate font-medium">Amara Okoye</span>
          <span className="truncate text-xs">amara@example.com</span>
        </p>
      </div>
    </aside>
  )
}
