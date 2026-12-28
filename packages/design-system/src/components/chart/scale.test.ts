import { heatSteps, niceTicks } from './scale.js'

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

describe('heatSteps', () => {
  it('takes five steps to a round number at or above the highest, whole for whole values', () => {
    expect(heatSteps([15])).toEqual({ count: 5, step: 3 })
    expect(heatSteps([37])).toEqual({ count: 5, step: 8 })
    expect(heatSteps([212])).toEqual({ count: 5, step: 50 })
    expect(heatSteps([7])).toEqual({ count: 5, step: 2 })
    expect(heatSteps([0.7, 0.2])).toEqual({ count: 5, step: 0.15000000000000002 })
    expect(heatSteps([3, 1])).toEqual({ count: 3, step: 1 })
    expect(heatSteps([212], 40)).toEqual({ count: 5, step: 8 })
    expect(heatSteps([0, 0])).toEqual({ count: 0, step: 0 })
    expect(heatSteps([])).toEqual({ count: 0, step: 0 })
    expect(heatSteps([0, 0], 40)).toEqual({ count: 0, step: 0 })
  })
})
