import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"

/** One for each chart colour. */
const CHANNELS = [
  { label: "Online shop", color: "bg-chart-1" },
  { label: "Market stall", color: "bg-chart-2" },
  { label: "Wholesale", color: "bg-chart-3" },
  { label: "Phone", color: "bg-chart-4" },
  { label: "Gift cards", color: "bg-chart-5" },
] as const

/** In pounds, in the order of the channels. */
const DAYS = [
  { label: "Mon", sales: [820, 0, 460, 120, 60] },
  { label: "Tue", sales: [760, 0, 380, 90, 45] },
  { label: "Wed", sales: [905, 180, 520, 140, 70] },
  { label: "Thu", sales: [870, 210, 610, 110, 80] },
  { label: "Fri", sales: [1040, 260, 480, 160, 120] },
  { label: "Sat", sales: [1190, 640, 0, 130, 190] },
  { label: "Sun", sales: [980, 520, 0, 70, 150] },
] as const

const AXIS = [2000, 1000, 0]
const AXIS_END = 2400

const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
})

export function SalesCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Sales by channel</h2>
        </CardTitle>
        <CardDescription>Saturday was the best day, at £2,150.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Chart />
        <ul
          aria-hidden
          className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {CHANNELS.map(({ label, color }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-xs ${color}`} />
              {label}
            </li>
          ))}
        </ul>
        <SalesTable />
      </CardContent>
    </Card>
  )
}

/** Plain elements, stacked. Screen readers get the table instead. */
function Chart() {
  return (
    <div aria-hidden className="text-xs text-muted-foreground">
      <div className="relative ml-12 h-44">
        {AXIS.map((value) => (
          <div
            key={value}
            className="absolute inset-x-0 border-t"
            style={{ bottom: percentOfAxis(value) }}
          >
            <span className="absolute -left-12 -translate-y-1/2 tabular-nums">
              {pounds.format(value)}
            </span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end justify-around">
          {DAYS.map(({ label, sales }) => (
            <div
              key={label}
              title={`${label}: ${pounds.format(sum(sales))}`}
              className="flex w-6 flex-col-reverse gap-[2px] overflow-hidden rounded-t-[min(var(--radius-sm),4px)]"
              style={{ height: percentOfAxis(sum(sales)) }}
            >
              {CHANNELS.map(({ label: channel, color }, index) => (
                <div
                  key={channel}
                  // Without sales there is no bar, so there is no gap either.
                  className={`${color} ${sales[index] ? "" : "hidden"}`}
                  style={{ flex: sales[index] }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 ml-12 flex justify-around">
        {DAYS.map(({ label }) => (
          <span key={label} className="w-6 text-center">
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

function SalesTable() {
  return (
    <div className="sr-only">
      <table>
        <caption>Sales by day and channel</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            {CHANNELS.map(({ label }) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS.map(({ label, sales }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {CHANNELS.map((channel, index) => (
                <td key={channel.label}>{pounds.format(sales[index] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function sum(values: ReadonlyArray<number>): number {
  return values.reduce((total, value) => total + value, 0)
}

function percentOfAxis(value: number): string {
  return `${(value / AXIS_END) * 100}%`
}
