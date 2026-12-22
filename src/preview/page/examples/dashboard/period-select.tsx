import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/catalog/2026-12/preview/select"

const PERIODS = [
  { value: "this-week", label: "This week" },
  { value: "last-week", label: "Last week" },
  { value: "this-month", label: "This month" },
  { value: "this-year", label: "This year" },
]

export function PeriodSelect() {
  return (
    <Select items={PERIODS} defaultValue="this-week">
      <SelectTrigger size="sm" aria-label="Period">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {PERIODS.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
