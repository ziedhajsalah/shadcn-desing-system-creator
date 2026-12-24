import { describe, expect, it } from "vitest"
import type { ThemeTokens } from "@/domain/catalog"
import type { ResolvedDesign } from "@/domain/resolve-design"
import { resolveDesign } from "@/domain/resolve-design"
import { createDesign } from "@/domain/create-design"
import { ok } from "@/domain/result"
import { testCatalog } from "@/domain/test-catalog"
import type { CompileResult } from "@/preview/preview-compiler"
import type { CompileInput } from "./compile-input"
import { createPreviewCompiler } from "./create-preview-compiler"

const { catalogVersion, tokens } = resolveDesign(
  createDesign(testCatalog, "nova", "Test"),
  testCatalog
)
const A = withButton("h-8")
const B = withButton("h-9")
const C = withButton("h-10")

describe("createPreviewCompiler", () => {
  it("starts no worker before it is needed", async () => {
    const { compiler, workers } = setUp()
    expect(workers).toHaveLength(0)

    void compiler.compile(A)
    expect(workers).toHaveLength(1)
  })

  it("answers with the worker's result", async () => {
    const { compiler, answer } = setUp()
    const outcome = compiler.compile(A)
    answer(answerWith("a"))

    expect(await outcome).toEqual(answerWith("a"))
  })

  it("skips the edits between the running one and the latest", async () => {
    const { compiler, compiled, answer } = setUp()
    const outcomes = [A, B, C].map((design) => compiler.compile(design))
    expect(compiled()).toEqual(["h-8"])

    answer(answerWith("a"))
    expect(compiled()).toEqual(["h-8", "h-10"])
    answer(answerWith("c"))

    expect(await Promise.all(outcomes)).toEqual([
      answerWith("a"),
      "superseded",
      answerWith("c"),
    ])
  })

  it("compiles the same design only once in a row", async () => {
    const { compiler, compiled, answer } = setUp()
    const first = compiler.compile(A)
    const whileRunning = compiler.compile(withButton("h-8"))
    answer(answerWith("a"))
    await first
    const afterwards = compiler.compile(withButton("h-8"))

    expect(compiled()).toEqual(["h-8"])
    expect(await whileRunning).toEqual(answerWith("a"))
    expect(await afterwards).toEqual(answerWith("a"))
  })

  it("compiles again when an edit is undone", async () => {
    const { compiler, compiled, answer } = setUp()
    for (const design of [A, B, A]) {
      const outcome = compiler.compile(design)
      answer(answerWith("css"))
      await outcome
    }

    expect(compiled()).toEqual(["h-8", "h-9", "h-8"])
  })

  it.each([
    ["shadow-md", "0 1px red", true],
    ["radius", "2rem", false],
    ["spacing", "1rem", false],
    ["font-sans", "Georgia", false],
  ])(
    "compiles again when %s changes to %s: %s",
    async (id, value, isNeeded) => {
      const { compiler, inputs, answer } = setUp()
      const outcome = compiler.compile(A)
      answer(answerWith("css"))
      await outcome
      void compiler.compile({ ...A, tokens: withShared({ [id]: value }) })

      expect(inputs()).toHaveLength(isNeeded ? 2 : 1)
      if (isNeeded) expect(inputs()[1]?.tokens).toMatchObject({ [id]: value })
    }
  )

  it("does not compile again for a colour", async () => {
    const { compiler, inputs, answer } = setUp()
    const outcome = compiler.compile(A)
    answer(answerWith("css"))
    await outcome
    const light = { ...tokens.light, primary: "red" }

    expect(
      await compiler.compile({ ...A, tokens: { ...tokens, light } })
    ).toEqual(answerWith("css"))
    expect(inputs()).toHaveLength(1)
  })

  it("reports a crash and starts a new worker for the next edit", async () => {
    const { compiler, workers, compiled, answer } = setUp()
    const crashed = compiler.compile(A)
    const waiting = compiler.compile(B)
    answer("crashed")

    expect(await crashed).toMatchObject({ ok: false, error: { ruleId: null } })
    expect(workers.map(({ isStopped }) => isStopped)).toEqual([true, false])
    expect(compiled()).toEqual(["h-8", "h-9"])

    answer(answerWith("b"))
    expect(await waiting).toEqual(answerWith("b"))
  })

  it("tries the same design again after a crash", async () => {
    const { compiler, compiled, answer } = setUp()
    void compiler.compile(A)
    answer("crashed")
    void compiler.compile(A)

    expect(compiled()).toEqual(["h-8", "h-8"])
  })

  it("stops when disposed, and can be used again", async () => {
    const { compiler, workers, compiled } = setUp()
    const outcomes = [compiler.compile(A), compiler.compile(B)]
    compiler.dispose()

    expect(await Promise.all(outcomes)).toEqual(["superseded", "superseded"])
    expect(workers[0]?.isStopped).toBe(true)

    void compiler.compile(B)
    expect(workers).toHaveLength(2)
    expect(compiled()).toEqual(["h-8", "h-9"])
  })
})

interface FakeWorker {
  readonly inputs: Array<CompileInput>
  readonly onAnswer: (answer: CompileResult | "crashed") => void
  isStopped: boolean
}

function setUp() {
  const workers: Array<FakeWorker> = []
  const compiler = createPreviewCompiler((onAnswer) => {
    const worker: FakeWorker = { inputs: [], onAnswer, isStopped: false }
    workers.push(worker)
    return {
      compile: (input) => void worker.inputs.push(input),
      stop: () => {
        worker.isStopped = true
      },
    }
  })

  const inputs = () => workers.flatMap((worker) => worker.inputs)

  return {
    compiler,
    workers,
    /** Everything any worker was asked to compile. */
    inputs,
    /** The same, as the classes of the button. */
    compiled: () => inputs().map(({ rules }) => rules["cn-button"]),
    /** Answers for the newest worker. */
    answer: (answer: CompileResult | "crashed") =>
      workers.at(-1)?.onAnswer(answer),
  }
}

function answerWith(css: string): CompileResult {
  return ok({ css, rules: {} })
}

function withButton(classes: string): ResolvedDesign {
  return {
    catalogVersion,
    tokens,
    rules: { "cn-button": classes },
    iconLibrary: "lucide",
  }
}

function withShared(change: Record<string, string>): ThemeTokens {
  return { ...tokens, shared: { ...tokens.shared, ...change } }
}
