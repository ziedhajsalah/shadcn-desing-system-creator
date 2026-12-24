import type { OptionGroup } from "../shared/select-field"

/** More than fit in the popup, so that it shows its scroll buttons. */
export const TIME_ZONES: ReadonlyArray<OptionGroup> = [
  {
    label: "Europe",
    items: [
      { value: "lisbon", label: "Lisbon" },
      { value: "dublin", label: "Dublin" },
      { value: "london", label: "London" },
      { value: "madrid", label: "Madrid" },
      { value: "paris", label: "Paris" },
      { value: "berlin", label: "Berlin" },
      { value: "rome", label: "Rome" },
      { value: "warsaw", label: "Warsaw" },
      { value: "athens", label: "Athens" },
      { value: "helsinki", label: "Helsinki" },
      { value: "istanbul", label: "Istanbul" },
    ],
  },
  {
    label: "Africa",
    items: [
      { value: "casablanca", label: "Casablanca" },
      { value: "tunis", label: "Tunis" },
      { value: "lagos", label: "Lagos" },
      { value: "cairo", label: "Cairo" },
      { value: "nairobi", label: "Nairobi" },
      { value: "johannesburg", label: "Johannesburg" },
    ],
  },
  {
    label: "Americas",
    items: [
      { value: "halifax", label: "Halifax" },
      { value: "new-york", label: "New York" },
      { value: "chicago", label: "Chicago" },
      { value: "denver", label: "Denver" },
      { value: "los-angeles", label: "Los Angeles" },
      { value: "bogota", label: "Bogotá" },
      { value: "sao-paulo", label: "São Paulo" },
    ],
  },
  {
    label: "Asia and Pacific",
    items: [
      { value: "dubai", label: "Dubai" },
      { value: "karachi", label: "Karachi" },
      { value: "kolkata", label: "Kolkata" },
      { value: "dhaka", label: "Dhaka" },
      { value: "bangkok", label: "Bangkok" },
      { value: "singapore", label: "Singapore" },
      { value: "tokyo", label: "Tokyo" },
      { value: "sydney", label: "Sydney" },
      { value: "auckland", label: "Auckland" },
    ],
  },
]
