/**
 * Whether an address only works on the computer that it is opened on, such as
 * "localhost". Takes what `window.location.hostname` gives.
 */
export function isThisComputer(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "[::1]" ||
    hostname === "0.0.0.0" ||
    /^127(\.\d+){3}$/.test(hostname)
  )
}
