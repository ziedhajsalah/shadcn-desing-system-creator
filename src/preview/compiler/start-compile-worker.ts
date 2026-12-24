import type { CompileResult } from "@/preview/preview-compiler"
import type { StartCompileWorker } from "./create-preview-compiler"

export const startCompileWorker: StartCompileWorker = (onAnswer) => {
  // Vite only finds the worker when it is written exactly like this.
  const worker = new Worker(new URL("./compile.worker.ts", import.meta.url), {
    type: "module",
  })
  worker.onmessage = ({ data }: MessageEvent<CompileResult>) => onAnswer(data)
  worker.onerror = () => onAnswer("crashed")

  return {
    compile: (input) => worker.postMessage(input),
    stop: () => worker.terminate(),
  }
}
