import { DownloadIcon } from "lucide-react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import { Button } from "@/catalog/2026-12/preview/button"
import { HeadlineFigures } from "./headline-figures"
import { NewOrderDialog } from "./new-order-dialog"
import { OrdersCard } from "./orders-card"
import { PackingCard } from "./packing-card"
import { PeriodSelect } from "./period-select"
import { SalesCard } from "./sales-card"
import { Sidebar } from "./sidebar"

/** An example page: the overview of an online shop. */
export function DashboardPage() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      {/* The columns depend on the room beside the sidebar, not on the page. */}
      <main className="@container min-w-0 flex-1 p-6">
        <div className="grid gap-6">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="grid gap-1">
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Overview
              </h1>
              <p className="text-sm text-muted-foreground">
                Monday 14 to Sunday 20 December
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PeriodSelect />
              <Button variant="outline">
                <DownloadIcon data-icon="inline-start" />
                Export
              </Button>
              <NewOrderDialog />
            </div>
          </header>

          <p className="flex flex-wrap items-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground">
            <Badge>New</Badge>
            Parcels can now be collected on Saturdays.
            <Badge variant="link" render={<a href="#" />}>
              See collection times
            </Badge>
          </p>

          <HeadlineFigures />

          <div className="grid gap-6 @xl:grid-cols-[3fr_2fr]">
            <SalesCard />
            <PackingCard />
          </div>

          <OrdersCard />
        </div>
      </main>
    </div>
  )
}
