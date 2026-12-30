import { dateMatchModifiers } from 'react-day-picker'
import type { CalendarOptions } from '../calendar/calendar.js'

export interface DateLimits {
  /** The `min` and `max` of the `DatePicker`. */
  min?: Date
  max?: Date
  /** The closed days, `calendarProps.disabled` of the `DatePicker`; not its own `disabled`, which locks the field. */
  disabled?: CalendarOptions['disabled']
}

/**
 * Why a form should refuse what a typed `DatePicker` reported: `'invalid'` for a text that is not a date, else the name
 * of the limit it breaks. `undefined` for an allowed date and for an empty field. Whole days are compared, as in the calendar.
 * Call it from client code: a Server Component or a server action cannot.
 */
export function dateProblem(date: Date | null | undefined, { min, max, disabled }: DateLimits = {}): 'invalid' | 'min' | 'max' | 'disabled' | undefined {
  if (!date) return undefined
  if (Number.isNaN(date.getTime())) return 'invalid'
  if (min && dateMatchModifiers(date, { before: min })) return 'min'
  if (max && dateMatchModifiers(date, { after: max })) return 'max'
  if (disabled && dateMatchModifiers(date, disabled)) return 'disabled'
  return undefined
}
