# DatePicker

Type a date or pick it from a popover calendar.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/date-picker/date-picker.d.ts`.

Exports: `DatePicker`.

- The date is typed or picked: a text field with a calendar button. Use `typed={false}`, a button that only opens the calendar, for a date nobody knows by heart, such as the next free delivery day.
- The week starts on Monday.
- The field accepts the locale's order of day, month and year with ".", "/", "-" or a space between them, one or two digits for day and month, two or four for the year, and digits alone ("24121984"). Spaces around a separator and one final dot are accepted, as in "24. 12. 1984.". A two-digit year is the one from 80 years back to 20 ahead of today, and a century earlier when that would be after `max`.
- Leaving the field or Enter rewrites a date in the locale's order with two-digit day and month and a four-digit year; any other text stays as typed. In controlled use, a typed date the product did not take over is replaced there by `value`, or emptied when `value` is `null`. Digits are Latin and the calendar Gregorian in every locale; other digits and calendars are not read.
- `onValueChange` runs on every keystroke that changes the reading, and on a pick: a `Date`, `null` when empty, or an invalid `Date` when the text is not a date. Check it with `dateProblem`, and in controlled use keep what you are given, the invalid `Date` included. With `typed={false}` it only ever reports a date.
- The component shows no error of its own, and a typed date can be wrong: every form with a typed date checks it on submit and puts its words in the `Field`. `dateProblem(date, { min, max, disabled })` takes the field's `min` and `max`, and its `calendarProps.disabled` as `disabled`, and returns `'invalid'` ("Enter a date like 24.12.1984"), `'min'` ("Choose a date from 01.01.2024"), `'max'` ("Choose a date up to 31.12.2024"), `'disabled'` ("Choose a day from Monday to Friday") or `undefined`. It says nothing about an empty field. Call it from client code: a Server Component or a server action cannot, and checks the submitted text itself.
- `min` and `max` close the days outside them and stop the month arrows there; `calendarProps.disabled` closes further days; `calendarProps.startMonth` and `endMonth` replace where the arrows stop. A closed day can still be typed, whichever of these closes it, and is reported: the product's check (`dateProblem`) refuses it and names the limit. `dateProblem` does not know `startMonth`, `endMonth` or `hidden`: use `min`, `max` and `disabled` for dates that are wrong. `min`, `max` and `labels` exist only on the typed field; with `typed={false}`, use `calendarProps`.
- The placeholder is the format ("dd.mm.yyyy"). Give it with an example in the Field's help text too ("Day.Month.Year, e.g. 24.12.1984"), because a placeholder disappears on the first key.
- Rendered on a server, pass `locale`, so the format shown is the one that is read. Without it the field has no text and no format until it has mounted in the browser.
- A field that is mounted again starts empty after text that was not a date, because an invalid `Date` cannot be turned back into text: reset it to `null` there.
- The value is a local calendar date (midnight in the user's time zone). Never serialise it with `toISOString()`, which shifts the day east of UTC; use `toLocalDateString(date)` (yyyy-MM-dd from local parts).
- Pass `name` to submit the value with a form: `yyyy-MM-dd` for a date, the text as typed when it is not a date, so a server refuses it, and an empty string when empty.
- Deleting the text clears the value. With `typed={false}`, clicking the selected day keeps it and there is no clear action: a product that needs one controls the picker and renders its own button that sets `value={null}`.
- Uncontrolled use: pass `defaultValue`. `value={undefined}` means uncontrolled.
- For dates far from today picked in the calendar, pass `calendarProps={{ captionLayout: 'dropdown', startMonth, endMonth }}`.
- In forced colors (Windows contrast themes) an invalid field or trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the calendar icon takes the text colour around it.
- In forced colors (Windows contrast themes) the open trigger of `typed={false}` keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the placeholder of `typed={false}` is in the disabled colour, so it does not read as a picked value.
- Accessibility: A text input named by its Field label or `aria-label`, followed by a button named "Open calendar" and then the name of the field, with `aria-haspopup="dialog"` and `aria-expanded`; the button or Alt+↓ in the input opens a dialog named like the field ("Choose a date" for a field without a name; both words in `labels`) with focus on the selected day, arrow keys move between days, and Esc or a pick closes it and returns focus to the input. With `typed={false}` the trigger is a `combobox` named by its Field label and reading the chosen date; Enter opens the dialog, named like the field (by `placeholder` for a field without a name), and closing returns focus to the trigger.
