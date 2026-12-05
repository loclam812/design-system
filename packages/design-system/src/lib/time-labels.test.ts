import { dayLabel } from './time-labels.js'

describe('dayLabel', () => {
  it('drops every comma from a date in another year', () => {
    expect(dayLabel(new Date(2025, 10, 13), new Date(2026, 11, 5), 'en-US')).toBe('Thu Nov 13 2025')
  })
})
