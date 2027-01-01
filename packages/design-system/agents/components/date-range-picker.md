# DateRangePicker

Pick a start and end date, with quick presets.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/date-range-picker/date-range-picker.d.ts`.

Exports: `DateRangePicker`.

- First click sets the start, second click the end. A click after that starts a new range.
- Presets cover the common ranges (today, last 7 days, this month) and sit to the left of the calendar.
- The input shows the range in words, and asks for the end date while it is missing.
- Values are local calendar dates; never serialise them with `toISOString()` (use `toLocalDateString`).
- Closing the popover after only the start click leaves `{ from }` as the value; treat a missing `to` as incomplete.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the preset that matches the range is filled.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the calendar icon takes the text colour of the trigger.
- Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label, and its text is the range in words; Enter or Space opens a popover, a `dialog` named like the trigger (the Field label, `aria-labelledby` or `aria-label`), else "Date range" (`labels.popup`), with focus in the calendar, and Escape closes it and returns focus to the trigger; presets are buttons whose `aria-pressed` marks the matching range; the calendar icon is hidden.
