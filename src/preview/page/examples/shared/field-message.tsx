export interface FieldText {
  readonly label: string
  readonly hint?: string
  /** Shown instead of the hint. Also marks the control as invalid. */
  readonly error?: string
}

/** What a control needs to belong to its label and message. */
export interface ControlProps {
  readonly id: string
  readonly "aria-describedby": string | undefined
  readonly "aria-invalid": true | undefined
}

type Message = Pick<FieldText, "hint" | "error">

export function controlProps(
  id: string,
  { hint, error }: Message
): ControlProps {
  return {
    id,
    "aria-describedby": (error ?? hint) ? messageId(id) : undefined,
    "aria-invalid": error ? true : undefined,
  }
}

/** The hint or error of the control with this id. */
export function FieldMessage({
  controlId,
  hint,
  error,
}: Message & { readonly controlId: string }) {
  const text = error ?? hint
  if (!text) return null
  return (
    <p
      id={messageId(controlId)}
      className={
        error ? "text-sm text-destructive" : "text-sm text-muted-foreground"
      }
    >
      {text}
    </p>
  )
}

function messageId(controlId: string): string {
  return `${controlId}-message`
}
