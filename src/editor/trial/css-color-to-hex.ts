/** A colour input only takes "#rrggbb", but most theme colours are oklch. */
export function cssColorToHex(color: string): string {
  const canvas = document.createElement("canvas")
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext("2d")
  if (!context) return "#000000"

  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return `#${[red, green, blue].map(toHexByte).join("")}`
}

function toHexByte(value = 0): string {
  return value.toString(16).padStart(2, "0")
}
