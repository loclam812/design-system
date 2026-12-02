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
