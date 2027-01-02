type Part = 'day' | 'month' | 'year'

// ar-EG and fa-IR put invisible direction marks around the separator.
const directionMarks = /[\u061c\u200e\u200f]/g

function dateFormat(locale?: string) {
  const parts = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' } as Intl.DateTimeFormatOptions).formatToParts(new Date(2001, 1, 3))
  return {
    order: parts.map((part) => part.type).filter((type): type is Part => type === 'day' || type === 'month' || type === 'year'),
    separator: parts.find((part) => part.type === 'literal')?.value.replace(directionMarks, '').trim() || '/',
  }
}

function join(locale: string | undefined, values: Record<Part, string>) {
  const { order, separator } = dateFormat(locale)
  return order.map((part) => values[part]).join(separator)
}

function split(text: string, order: Part[]): string[] | undefined {
  // cs, hr and ko write "24. 12. 2026" and some a final dot.
  const separated = /^(\d+)(?:\s*[./-]\s*|\s+)(\d+)(?:\s*[./-]\s*|\s+)(\d+)\.?$/.exec(text)
  if (separated) return separated.slice(1)
  if (!/^(\d{6}|\d{8})$/.test(text)) return undefined
  let start = 0
  return order.map((part) => text.slice(start, (start += part === 'year' ? text.length - 4 : 2)))
}

function localDate(year: number, month: number, day: number) {
  const date = new Date(2000, 0, 1)
  date.setFullYear(year, month - 1, day)
  return date
}

/** The date `text` reads as in the locale's order, or `null` when it is not one. */
export function readDate(text: string, locale: string | undefined, today: Date, max?: Date): Date | null {
  const { order } = dateFormat(locale)
  const pieces = split(text.replace(directionMarks, '').trim(), order)
  if (!pieces) return null
  const written = Object.fromEntries(order.map((part, index) => [part, pieces[index]!])) as Record<Part, string>
  if (written.day.length > 2 || written.month.length > 2 || ![2, 4].includes(written.year.length)) return null
  const day = Number(written.day)
  const month = Number(written.month)
  let year = Number(written.year)
  if (written.year.length === 2) {
    const earliest = today.getFullYear() - 80
    year = earliest + ((((year - earliest) % 100) + 100) % 100)
    if (max && localDate(year, month, day) > max) year -= 100
  }
  const date = localDate(year, month, day)
  return year > 0 && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

export function writeDate(date: Date, locale?: string): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0')
  return join(locale, { day: pad(date.getDate(), 2), month: pad(date.getMonth() + 1, 2), year: pad(date.getFullYear(), 4) })
}

/** The format of `writeDate` for the placeholder, such as `dd.mm.yyyy`. */
export function datePattern(locale?: string, letters = { day: 'dd', month: 'mm', year: 'yyyy' }): string {
  return join(locale, letters)
}
