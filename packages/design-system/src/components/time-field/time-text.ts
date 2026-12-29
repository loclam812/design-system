export function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

/** "9", "930", "9:30", "09.30" or "9 30" as `HH:mm`; `null` for any other text. */
export function readTime(text: string): string | null {
  const [, hour, minute = '00'] = /^(\d{1,2})(?:[:. ]?(\d{2}))?$/.exec(text.trim()) ?? []
  const time = `${hour?.padStart(2, '0')}:${minute}`
  return isTime(time) ? time : null
}
