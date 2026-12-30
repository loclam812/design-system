import { isTime, readTime } from './time-text.js'

const two = (number: number) => String(number).padStart(2, '0')
const hours = Array.from({ length: 24 }, (_, hour) => hour)
const minutes = Array.from({ length: 60 }, (_, minute) => minute)

describe('readTime', () => {
  it('reads one or two digits as the hour', () => {
    for (const hour of hours) {
      expect(readTime(String(hour))).toBe(`${two(hour)}:00`)
      expect(readTime(two(hour))).toBe(`${two(hour)}:00`)
    }
  })

  it('reads every time of the day, with and without a separator', () => {
    for (const hour of hours) {
      for (const minute of minutes) {
        const written = `${two(hour)}:${two(minute)}`
        for (const gap of ['', ':', '.', ' ']) {
          expect(readTime(`${hour}${gap}${two(minute)}`)).toBe(written)
          expect(readTime(`${two(hour)}${gap}${two(minute)}`)).toBe(written)
        }
      }
    }
  })

  it('ignores spaces around the text', () => {
    expect(readTime(' 9:30 ')).toBe('09:30')
  })

  it.each([
    '', ' ', '24', '93', '24:00', '2400', '9:60', '960', '9:3', '9:', ':30', '9.', '9:300', '12345', '9-30', '9,30', '9/30',
    '9h30', '9 pm', '9:30am', '-9', '9  30', '9::30', '100:00', 'noon', '٩:٣٠',
  ])('does not read %j as a time', (text) => {
    expect(readTime(text)).toBeNull()
  })
})

describe('isTime', () => {
  it('is true for every written time', () => {
    for (const hour of hours) for (const minute of minutes) expect(isTime(`${two(hour)}:${two(minute)}`)).toBe(true)
  })

  it.each(['9:30', '0930', '09.30', ' 09:30', '09:30 ', '24:00', '09:60', '09:30:00', '', null, undefined, 930, ['09:30']])('is false for %j', (value) => {
    expect(isTime(value)).toBe(false)
  })
})
