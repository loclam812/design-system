function niceStep(rough: number) {
  const power = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / power
  return (fraction < 1.5 ? 1 : fraction < 3 ? 2 : fraction < 7 ? 5 : 10) * power
}

const clean = (value: number) => Number(value.toPrecision(12))

/** Round axis ticks that cover `min`…`max`, about five of them. */
export function niceTicks(min: number, max: number): number[] {
  if (min === max) {
    const step = niceStep(Math.abs(min) / 5 || 1)
    return [clean(min - step), min, clean(min + step)]
  }
  const step = niceStep((max - min) / 4)
  const ticks: number[] = []
  for (let tick = Math.floor(min / step) * step; tick <= Math.ceil(max / step) * step + step / 2; tick += step) ticks.push(clean(tick))
  return ticks
}

/** Maps a value in `domain` to a position in `range`. */
export const scaleLinear = ([d0, d1]: [number, number], [r0, r1]: [number, number]) => (value: number) =>
  d1 === d0 ? (r0 + r1) / 2 : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)

/** Equal steps from zero to a round top: five, or one per number when whole values stay below 5. */
export function heatSteps(values: number[], max?: number) {
  const found = Math.max(0, ...values)
  if (found <= 0) return { count: 0, step: 0 }
  const highest = max ?? found
  const whole = values.every(Number.isInteger) && Number.isInteger(highest)
  if (whole && highest < 5) return { count: highest, step: 1 }
  if (max !== undefined) return { count: 5, step: max / 5 }
  const power = 10 ** Math.floor(Math.log10(highest / 5))
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((factor) => factor * power).find((size) => size * 5 >= highest * (1 - 1e-9) && (!whole || Number.isInteger(size)))!
  return { count: 5, step }
}
