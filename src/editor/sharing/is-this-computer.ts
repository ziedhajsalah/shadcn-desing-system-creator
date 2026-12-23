/**
 * Whether an address with this host name leads every computer to itself, and so
 * to nothing on a computer that does not run the app.
 */
export function isThisComputer(hostname: string): boolean {
  return (
    /^(.+\.)?localhost$/.test(hostname) ||
    /^127\.\d+\.\d+\.\d+$/.test(hostname) ||
    // `location.hostname` has the brackets.
    ["[::1]", "0.0.0.0"].includes(hostname)
  )
}
