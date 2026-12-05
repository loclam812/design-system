/** "Today", "Yesterday", then the short date ("Thu 12 Nov"), with the year when it is not this year. */
export function dayLabel(date: Date, now: Date, locale?: string) {
  const start = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const days = Math.round((start(date) - start(now)) / 86_400_000)
  if (days === 0 || days === -1) {
    const word = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day')
    return word.charAt(0).toUpperCase() + word.slice(1)
  }
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric' })
    .format(date)
    .replaceAll(',', '')
}

/** The time of day as the locale writes it: "09:41" on a 24-hour clock, "9:41 AM" on a 12-hour one. */
export function timeOfDay(locale?: string) {
  const twelveHour = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12
  return new Intl.DateTimeFormat(locale, { hour: twelveHour ? 'numeric' : '2-digit', minute: '2-digit' })
}
