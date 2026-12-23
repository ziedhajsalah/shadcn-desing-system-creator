import { SunIcon } from "lucide-react"
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/catalog/2026-12/preview/select"
import { HeldList } from "./layout/held-list"
import { LabelledSample } from "./layout/labelled-sample"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { stayAsItIs } from "./layout/stay-as-it-is"

const STATES = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
  "open",
] as const satisfies ReadonlyArray<ShownState>

/** A trigger has classes of its own for its size and for a placeholder. */
const TRIGGERS = {
  "default-placeholder": { size: "default", value: null },
  "default-value": { size: "default", value: "Value" },
  "sm-placeholder": { size: "sm", value: null },
  "sm-value": { size: "sm", value: "Value" },
} as const

const TRIGGER_NAMES = [
  "default-placeholder",
  "default-value",
  "sm-placeholder",
  "sm-value",
] as const satisfies ReadonlyArray<keyof typeof TRIGGERS>

/** More than fit in the space of a list with scroll buttons. */
const MANY_ITEMS = ["One", "Two", "Three", "Four", "Five", "Six"]

const SCROLL_BUTTON_STATES = [
  "default",
  "hover",
] as const satisfies ReadonlyArray<ShownState>

/** Select: the trigger in every state, and its list, held open. */
export function SelectSample() {
  return (
    <SampleSection title="Select">
      <SampleTable
        label="Select trigger states"
        rowKind="State"
        rows={STATES}
        columnKind="Size and content"
        columns={TRIGGER_NAMES}
        nameOf={(state, trigger) => `select/${trigger}/${state}`}
        renderSample={(state, trigger) => (
          <Select
            value={TRIGGERS[trigger].value}
            open={state === "open"}
            modal={false}
            onOpenChange={stayAsItIs}
          >
            <SelectTrigger
              aria-label="Select"
              size={TRIGGERS[trigger].size}
              {...showState(state)}
              aria-haspopup="listbox"
            >
              <SelectValue placeholder="Placeholder" />
            </SelectTrigger>
          </Select>
        )}
      />
      {/* In a row of their own, so that they stay together. */}
      <div className="flex w-full flex-wrap gap-x-12 gap-y-8">
        <LabelledSample label="List" name="select/list" className="w-44">
          <HeldList value="selected">
            <SelectGroup>
              <SelectLabel>Label</SelectLabel>
              <SelectItem value="item" {...showState("default")}>
                Item
              </SelectItem>
              <SelectItem value="icon" {...showState("default")}>
                <SunIcon />
                With an icon
              </SelectItem>
              <SelectItem value="selected" {...showState("selected")}>
                Selected
              </SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectItem value="focus" {...showState("focus")}>
                Focus
              </SelectItem>
              <SelectItem value="disabled" {...showState("disabled")}>
                Disabled
              </SelectItem>
            </SelectGroup>
          </HeldList>
        </LabelledSample>
        {SCROLL_BUTTON_STATES.map((state) => (
          <LabelledSample
            key={state}
            label={`Scroll buttons, ${state}`}
            name={`select/scroll-buttons/${state}`}
            className="w-44"
          >
            {/* "clip" and not "hidden", so that the arrow keys cannot scroll it. */}
            <HeldList className="h-36 overflow-clip">
              {/* The list has its own when it scrolls, but not at its ends. */}
              <SelectScrollUpButton keepMounted {...showState(state)} />
              <SelectGroup>
                {MANY_ITEMS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectScrollDownButton keepMounted {...showState(state)} />
            </HeldList>
          </LabelledSample>
        ))}
        <LabelledSample label="Value with an icon" name="select/with-icon">
          <Select value="Value" modal={false} onOpenChange={stayAsItIs}>
            <SelectTrigger aria-label="Select" {...showState("default")}>
              <SelectValue>
                <SunIcon />
                Value
              </SelectValue>
            </SelectTrigger>
          </Select>
        </LabelledSample>
      </div>
    </SampleSection>
  )
}
