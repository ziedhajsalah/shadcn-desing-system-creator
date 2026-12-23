import { hasSample, samples } from "./samples"

interface ComponentPageProps {
  /** The one to show. All of them if it is null, or if there is no sample of it. */
  readonly componentId: string | null
}

/** Every variant, size and state of the components. */
export function ComponentPage({ componentId }: ComponentPageProps) {
  const shown = hasSample(componentId)
    ? samples.filter((sample) => sample.componentId === componentId)
    : samples
  return (
    <main className="flex flex-col gap-12 p-6">
      <h1 className="sr-only">Preview</h1>
      {shown.map(({ componentId: id, Sample }) => (
        <Sample key={id} />
      ))}
    </main>
  )
}
