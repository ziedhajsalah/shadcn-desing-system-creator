/**
 * Keeps a sample as it is, whatever someone presses or clicks, so that it goes on
 * showing the state that it stands for. For `onOpenChange` next to `open`, and for
 * `onValueChange` and `onCheckedChange` next to `value` and `checked`: without an
 * answer, Base UI waits for those to change.
 */
export function stayAsItIs(
  _next: unknown,
  change: { readonly cancel: () => void }
): void {
  change.cancel()
}
