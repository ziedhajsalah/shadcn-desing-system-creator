import { EllipsisIcon } from "lucide-react"
import type { ComponentProps } from "react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import { Button } from "@/catalog/2026-12/preview/button"
import { Checkbox } from "@/catalog/2026-12/preview/checkbox"
import type { Order, OrderStatus } from "./orders"

const STATUS_VARIANTS: Record<
  OrderStatus,
  ComponentProps<typeof Badge>["variant"]
> = {
  Paid: "default",
  "To pack": "secondary",
  Sent: "outline",
  Refunded: "destructive",
  Draft: "ghost",
}

export function OrdersTable({
  orders,
}: {
  readonly orders: ReadonlyArray<Order>
}) {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Latest orders</caption>
      <thead className="text-muted-foreground">
        <tr className="border-b">
          <th scope="col" className="w-8 py-2">
            <span className="sr-only">Select</span>
          </th>
          <th scope="col" className="py-2 pr-4 font-medium">
            Order
          </th>
          <th scope="col" className="py-2 pr-4 font-medium">
            Customer
          </th>
          <th scope="col" className="py-2 pr-4 font-medium">
            Status
          </th>
          <th
            scope="col"
            className="hidden py-2 pr-4 font-medium @3xl:table-cell"
          >
            Placed
          </th>
          <th scope="col" className="py-2 pr-4 text-right font-medium">
            Total
          </th>
          <th scope="col" className="w-8 py-2">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.number} className="border-b last:border-b-0">
            <td className="py-2">
              <Checkbox aria-label={`Select order ${order.number}`} />
            </td>
            <th scope="row" className="py-2 pr-4 font-mono font-normal">
              {order.number}
            </th>
            <td className="py-2 pr-4">
              <span className="block font-medium">{order.customer}</span>
              <span className="block text-muted-foreground">{order.email}</span>
            </td>
            <td className="py-2 pr-4">
              <Badge variant={STATUS_VARIANTS[order.status]}>
                {order.status}
              </Badge>
            </td>
            <td className="hidden py-2 pr-4 text-muted-foreground @3xl:table-cell">
              {order.placed}
            </td>
            <td className="py-2 pr-4 text-right tabular-nums">{order.total}</td>
            <td className="py-2">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`More about order ${order.number}`}
              >
                <EllipsisIcon />
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
