/** Whole hours, minutes and seconds. */
export const split = (seconds: number) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, Math.floor(seconds) % 60] as const

/** Hours, minutes and seconds in words, without the parts that are zero; `units` writes one of them. */
export function inUnits(seconds: number, units: (count: number, index: number) => string) {
  const parts = split(seconds)
  return parts.flatMap((count, i) => (count || (i === 2 && !parts[0] && !parts[1]) ? [units(count, i)] : [])).join(' ')
}
