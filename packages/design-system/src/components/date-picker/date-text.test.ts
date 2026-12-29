import { datePattern, readDate, writeDate } from './date-text.js'

const today = new Date(2026, 11, 29)
const read = (text: string, locale = 'de-DE', max?: Date) => readDate(text, locale, today, max)
const christmas = new Date(2026, 11, 24)

describe('readDate', () => {
  it.each([
    ['de-DE', '24.12.2026'],
    ['en-GB', '24/12/2026'],
    ['en-US', '12/24/2026'],
    ['sv-SE', '2026-12-24'],
    ['ja-JP', '2026/12/24'],
  ])('reads the order of %s', (locale, text) => {
    expect(read(text, locale)).toEqual(christmas)
  })

  it.each(['24.12.2026', '24/12/2026', '24-12-2026', '24 12 2026', '  24.12.2026  ', '24.12.26', '24122026', '241226'])('accepts %j', (text) => {
    expect(read(text)).toEqual(christmas)
  })

  it('accepts one digit for day and month', () => {
    expect(read('3.2.2026')).toEqual(new Date(2026, 1, 3))
    expect(read('2/3/26', 'en-US')).toEqual(new Date(2026, 1, 3))
  })

  it('reads digits alone in the order of the locale', () => {
    expect(read('12242026', 'en-US')).toEqual(christmas)
    expect(read('20261224', 'sv-SE')).toEqual(christmas)
    expect(read('261224', 'sv-SE')).toEqual(christmas)
  })

  it.each([
    '', 'tomorrow', '24.12', '24.12.', '24.12.2', '24.12.202', '24.12.20266', '124.12.2026', '24.123.2026',
    '24.12.2026 x', '24..12.2026', '24,12,2026', '2412202', '2412', '31.02.2026', '29.02.2026', '31.04.2026',
    '00.12.2026', '24.00.2026', '24.13.2026', '24.12.0000', '٢٤.١٢.٢٠٢٦',
  ])('does not read %j as a date', (text) => {
    expect(read(text)).toBeNull()
  })

  it('knows the leap years', () => {
    expect(read('29.02.2024')).toEqual(new Date(2024, 1, 29))
    expect(read('29.02.1900')).toBeNull()
    expect(read('29.02.2000')).toEqual(new Date(2000, 1, 29))
  })

  it('reads a two-digit year from 80 years back to 20 ahead of today', () => {
    expect(read('01.01.46')?.getFullYear()).toBe(1946)
    expect(read('31.12.45')?.getFullYear()).toBe(2045)
    expect(read('24.12.40')?.getFullYear()).toBe(2040)
  })

  it('goes a century back when the date would be after max', () => {
    expect(read('24.12.40', 'de-DE', today)?.getFullYear()).toBe(1940)
    expect(read('29.12.26', 'de-DE', today)?.getFullYear()).toBe(2026)
    expect(read('30.12.26', 'de-DE', today)?.getFullYear()).toBe(1926)
  })

  it('keeps a four-digit year after max, for the product to name the limit', () => {
    expect(read('24.12.2040', 'de-DE', today)?.getFullYear()).toBe(2040)
  })
})

describe('writeDate', () => {
  it.each([
    ['de-DE', '03.02.2026'],
    ['en-GB', '03/02/2026'],
    ['en-US', '02/03/2026'],
    ['sv-SE', '2026-02-03'],
    ['ja-JP', '2026/02/03'],
    ['ar-EG', '03/02/2026'],
    ['fa-IR', '2026/02/03'],
    ['th-TH', '03/02/2026'],
  ])('writes %s as %s', (locale, text) => {
    expect(writeDate(new Date(2026, 1, 3), locale)).toBe(text)
    expect(read(text, locale)).toEqual(new Date(2026, 1, 3))
  })

  it('always writes a four-digit year', () => {
    expect(writeDate(new Date(1940, 11, 24), 'de-DE')).toBe('24.12.1940')
  })

  it('writes in the runtime locale without one', () => {
    expect(writeDate(christmas)).toMatch(/2026/)
  })
})

describe('datePattern', () => {
  it.each([
    ['de-DE', 'dd.mm.yyyy'],
    ['en-GB', 'dd/mm/yyyy'],
    ['en-US', 'mm/dd/yyyy'],
    ['sv-SE', 'yyyy-mm-dd'],
    ['ar-EG', 'dd/mm/yyyy'],
  ])('gives the format of %s', (locale, pattern) => {
    expect(datePattern(locale)).toBe(pattern)
  })
})

describe('readDate, dates written with spaces or a final dot', () => {
  it.each([
    ['cs-CZ', '24. 12. 2026'],
    ['hr-HR', '24. 12. 2026.'],
    ['hr-HR', '24.12.2026.'],
    ['ko-KR', '2026. 12. 24.'],
    ['de-DE', '24 . 12 . 2026'],
  ])('reads %s %j', (locale, text) => {
    expect(read(text, locale)).toEqual(christmas)
  })

  it.each(['24.12.2026..', '24122026.', '24/12/2026/'])('does not read %j', (text) => {
    expect(read(text)).toBeNull()
  })
})
