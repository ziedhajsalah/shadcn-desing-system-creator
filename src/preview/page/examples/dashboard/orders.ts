export type OrderStatus = "Paid" | "To pack" | "Sent" | "Refunded" | "Draft"

export interface Order {
  readonly number: number
  readonly customer: string
  readonly email: string
  readonly status: OrderStatus
  readonly placed: string
  readonly total: string
}

/** The latest orders of the invented shop, newest first. */
export const ORDERS: ReadonlyArray<Order> = [
  {
    number: 1048,
    customer: "Priya Halloran",
    email: "priya@example.com",
    status: "To pack",
    placed: "Today, 09:12",
    total: "£42.00",
  },
  {
    number: 1047,
    customer: "Tomasz Wren",
    email: "tomasz@example.com",
    status: "To pack",
    placed: "Today, 08:40",
    total: "£18.50",
  },
  {
    number: 1046,
    customer: "Ines Marlow",
    email: "ines@example.com",
    status: "Draft",
    placed: "Yesterday, 17:25",
    total: "£96.00",
  },
  {
    number: 1045,
    customer: "Lucas Fenn",
    email: "lucas@example.com",
    status: "Paid",
    placed: "Yesterday, 14:03",
    total: "£27.75",
  },
  {
    number: 1044,
    customer: "Noor Ashby",
    email: "noor@example.com",
    status: "Sent",
    placed: "Yesterday, 11:48",
    total: "£64.20",
  },
  {
    number: 1043,
    customer: "Esme Calloway",
    email: "esme@example.com",
    status: "Refunded",
    placed: "19 December, 16:30",
    total: "£31.00",
  },
]
