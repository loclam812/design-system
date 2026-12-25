const toHHmm = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function timeSlots(start: string, end: string, stepMinutes: number): string[] {
  if (!(stepMinutes > 0)) throw new RangeError('stepMinutes must be greater than 0')
  if (toMinutes(start) > toMinutes(end)) throw new RangeError('start must not be after end')
  const slots: string[] = []
  for (let t = toMinutes(start); t <= toMinutes(end); t += stepMinutes) slots.push(toHHmm(t))
  return slots
}
