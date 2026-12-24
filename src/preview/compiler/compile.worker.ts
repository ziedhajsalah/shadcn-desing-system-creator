import { compileCss } from "./compile-css"
import type { CompileInput } from "./compile-input"

self.onmessage = async ({ data }: MessageEvent<CompileInput>) => {
  self.postMessage(await compileCss(data))
}
