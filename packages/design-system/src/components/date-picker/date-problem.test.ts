import { dateProblem } from './date-problem.js'

const day = (date: number, hours = 0) => new Date(2026, 10, date, hours)

describe('dateProblem', () => {
  it('has nothing to say about an empty field or a date without limits', () => {
    expect(dateProblem(null, { min: day(20) })).toBeUndefined()
    expect(dateProblem(undefined)).toBeUndefined()
    expect(dateProblem(day(20))).toBeUndefined()
  })

  it('names a text that is not a date before any limit', () => {
    expect(dateProblem(new Date(Number.NaN), { min: day(20), disabled: true })).toBe('invalid')
  })

  it('names the limit a date passes, and accepts the limits themselves', () => {
    const limits = { min: day(10), max: day(20) }
    expect([9, 10, 20, 21].map((date) => dateProblem(day(date), limits))).toEqual(['min', undefined, undefined, 'max'])
  })

  it('compares days, not times: with `min` or `max` now, today is allowed', () => {
    expect(dateProblem(day(20), { min: day(20, 15) })).toBeUndefined()
    expect(dateProblem(day(20, 15), { max: day(20) })).toBeUndefined()
  })

  it.each([
    ['days of the week', { dayOfWeek: [0, 6] }],
    ['one day', day(21)],
    ['several days', [day(21), day(25)]],
    ['a stretch', { from: day(21), to: day(22) }],
    ['a function', (date: Date) => date.getDate() === 21],
    ['a list of all of these', [{ dayOfWeek: 0 }, day(21)]],
  ])('names a day closed by %s', (_, disabled) => {
    expect(dateProblem(day(21), { disabled })).toBe('disabled')
    expect(dateProblem(day(20), { disabled })).toBeUndefined()
  })

  it('names the limit of a day that is closed too', () => {
    expect(dateProblem(day(21), { min: day(23), disabled: { dayOfWeek: 6 } })).toBe('min')
  })
})
