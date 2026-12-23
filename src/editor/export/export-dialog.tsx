import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { FontSelection } from "@/domain/theme-fonts"
import { exportOutputs } from "./export-outputs"

/** Its content only exists while it is open, so edits do not pack a link. */
export function ExportDialog() {
  const id = useId()
  // Here and not in the content, so that the dialog opens with the same tab again.
  const [outputId, setOutputId] = useState(exportOutputs[0].id)
  const [fonts, setFonts] = useState<FontSelection>("changed")
  const tabId = (output: string) => `${id}-${output}`

  function showOutput(output: string) {
    // What was pressed goes away with its tab, and the focus should not.
    document.getElementById(tabId(output))?.focus()
    setOutputId(output)
  }

  return (
    // Edits can take away the option for the fonts, so it starts afresh.
    <Dialog onOpenChange={() => setFonts("changed")}>
      <DialogTrigger render={<Button size="sm" />}>Export</DialogTrigger>
      {/* Its top stays where it is when a tab has more or less to show. */}
      <DialogContent className="top-4 max-h-[calc(100dvh-2rem)] translate-y-0 grid-rows-[auto_minmax(0,1fr)] sm:top-[8dvh] sm:max-h-[84dvh] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Export</DialogTitle>
          <DialogDescription>
            Use this design in a project of your own.
          </DialogDescription>
        </DialogHeader>
        <Tabs
          className="min-h-0 gap-2"
          value={outputId}
          onValueChange={setOutputId}
        >
          {/* On a narrow screen the tabs need a second line. */}
          <TabsList className="max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto">
            {exportOutputs.map((output) => (
              <TabsTrigger
                key={output.id}
                id={tabId(output.id)}
                value={output.id}
                className="h-6.5 flex-none px-3 text-foreground/75"
              >
                {output.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {exportOutputs.map(({ id: value, Panel }) => (
            <TabsContent
              key={value}
              value={value}
              // To the edges of the dialog, so that nothing cuts off focus rings.
              // "inert" is a panel that closes: it stays for a moment, and would
              // push the new one down.
              className="-mx-4 -mb-4 min-h-0 overflow-y-auto rounded-b-xl px-4 pt-2 pb-4 ring-inset focus-visible:ring-3 focus-visible:ring-ring/50 inert:hidden"
            >
              <Panel
                showOutput={showOutput}
                fonts={fonts}
                onFontsChange={setFonts}
              />
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
