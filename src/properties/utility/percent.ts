// Rounded, because 0.07 * 100 is 7.000000000000001 for a computer. No control is
// as precise as this.

export function fractionToPercent(fraction: number): number {
  return Number((fraction * 100).toFixed(4))
}

export function percentToFraction(percent: number): number {
  return Number((percent / 100).toFixed(6))
}
