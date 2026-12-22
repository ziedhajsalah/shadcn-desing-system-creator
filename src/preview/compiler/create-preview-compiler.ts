import { fail } from "@/domain/result"
import type { CompileResult, PreviewCompiler } from "@/preview/preview-compiler"
import { toCompileInput } from "./compile-input"
import type { CompileInput } from "./compile-input"

export interface CompileWorker {
  /** Gives one answer. Only called when the previous one has arrived. */
  compile: (input: CompileInput) => void
  stop: () => void
}

export type StartCompileWorker = (
  onAnswer: (answer: CompileResult | "crashed") => void
) => CompileWorker

type Outcome = CompileResult | "superseded"

interface Job {
  readonly input: CompileInput
  readonly finish: (outcome: Outcome) => void
}

/** Runs one compile at a time and, when it is done, only the newest request. */
export function createPreviewCompiler(
  startWorker: StartCompileWorker
): PreviewCompiler {
  let worker: CompileWorker | null = null
  let running: Job | null = null
  let waiting: Job | null = null
  let latest: { key: string; outcome: Promise<Outcome> } | null = null

  function startNext() {
    if (running || !waiting) return
    running = waiting
    waiting = null
    worker ??= startWorker(receive)
    worker.compile(running.input)
  }

  function receive(answer: CompileResult | "crashed") {
    const job = running
    running = null
    if (answer === "crashed") {
      stopWorker()
      job?.finish(CRASHED)
    } else {
      job?.finish(answer)
    }
    startNext()
  }

  /** Also forgets the latest outcome, so that asking again tries again. */
  function stopWorker() {
    worker?.stop()
    worker = null
    latest = null
  }

  return {
    compile(design) {
      const input = toCompileInput(design)
      const key = JSON.stringify(input)
      if (latest?.key === key) return latest.outcome

      waiting?.finish("superseded")
      const outcome = new Promise<Outcome>((finish) => {
        waiting = { input, finish }
      })
      latest = { key, outcome }
      startNext()
      return outcome
    },
    dispose() {
      stopWorker()
      running?.finish("superseded")
      waiting?.finish("superseded")
      running = null
      waiting = null
    },
  }
}

const CRASHED = fail({
  ruleId: null,
  message:
    "The preview's compiler stopped working. Change something to try again, or reload the page.",
})
