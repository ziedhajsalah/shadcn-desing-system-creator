import { cssOutput } from "./css-output"
import type { ExportOutput } from "./export-output"
import { figmaOutput } from "./figma-output"
import { installOutput } from "./install-output"

/** In the order of the tabs. To add an output, add its file and a line here. */
export const exportOutputs: readonly [ExportOutput, ...Array<ExportOutput>] = [
  installOutput,
  cssOutput,
  figmaOutput,
]
