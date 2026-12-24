/** Saves a file on the person's computer, as a download of the browser. */
export function saveFile(name: string, content: Blob): void {
  const address = URL.createObjectURL(content)
  const link = document.createElement("a")
  link.href = address
  link.download = name
  link.click()
  // Not at once: Safari only starts to read the file after the click is over.
  setTimeout(() => URL.revokeObjectURL(address), 60_000)
}
