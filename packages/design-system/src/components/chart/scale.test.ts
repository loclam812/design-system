import { niceTicks } from './scale.js'

describe('niceTicks', () => {
  it('rounds the range out to 3 to 5 round steps', () => {
    expect(niceTicks(0, 47)).toEqual([0, 10, 20, 30, 40, 50])
    expect(niceTicks(0, 48_200)).toEqual([0, 10_000, 20_000, 30_000, 40_000, 50_000])
    expect(niceTicks(12, 18)).toEqual([12, 14, 16, 18])
  })

  it('crosses zero for negative values and survives a flat series', () => {
    expect(niceTicks(-30, 70)).toEqual([-40, -20, 0, 20, 40, 60, 80])
    expect(niceTicks(5, 5)).toEqual([4, 5, 6])
  })
})
