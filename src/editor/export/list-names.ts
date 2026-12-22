const list = new Intl.ListFormat("en-GB")

/** Such as "Button, Card and Input". */
export function listNames(names: ReadonlyArray<string>): string {
  return list.format(names)
}
