import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/catalog/2026-12/preview/tabs"
import { ORDERS } from "./orders"
import { OrdersTable } from "./orders-table"

const FILTERS = [
  { id: "all", label: "All", orders: ORDERS },
  {
    id: "to-pack",
    label: "To pack",
    orders: ORDERS.filter(({ status }) => status === "To pack"),
  },
  {
    id: "sent",
    label: "Sent",
    orders: ORDERS.filter(({ status }) => status === "Sent"),
  },
]

export function OrdersCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Latest orders</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList aria-label="Filter the orders">
            {FILTERS.map(({ id, label }) => (
              <TabsTrigger key={id} value={id}>
                {label}
              </TabsTrigger>
            ))}
            <TabsTrigger value="archived" disabled>
              Archived
            </TabsTrigger>
          </TabsList>
          {FILTERS.map(({ id, orders }) => (
            <TabsContent key={id} value={id}>
              <OrdersTable orders={orders} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <p className="text-muted-foreground">Page 1 of 53</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
