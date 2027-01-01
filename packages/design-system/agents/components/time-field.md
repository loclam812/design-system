# TimeField

A typed 24-hour time, for times that are not slots.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/time-field/time-field.d.ts`.

Exports: `TimeField`.

- Use it for a time that is not one of a set of slots, such as opening hours or a reminder; for bookable slots, a TimePicker.
- It accepts "9", "930", "0930", "9:30", "09.30" and "9 30", and writes `09:30` on blur and Enter; Enter still submits the form.
- The value is `HH:mm`, `null` when empty, or the text as typed when it is not a time: `isTime(value)` tells them apart. Keep in `value` whatever `onValueChange` reports, a text that is not a time included: on leaving the field or Enter, a typed time the product did not take over is replaced by `value`, or emptied when `value` is `null`. A new time or `null` in `value` replaces the text; a new text that is not a time is not shown.
- The Field's help text gives the format with an example ("24-hour, e.g. 09:30"), because the placeholder disappears on the first key; translate `placeholder` (`hh:mm` by default).
- What people typed stays; the Field shows the error on submit, in the product's words ("Enter a time like 09:30", "Choose a time from 08:00").
- ↑ ↓ move the time by `step` minutes (1 by default), Shift ten steps, and never pass `min`, `max`, 00:00 or 23:59; from an empty or unreadable field the first press writes `min`, else 00:00. A typed time outside `min` and `max` is reported as that time, so the product's check names the limit.
- Wrap it in FieldControl like any field; `name` submits `HH:mm`, the text as typed when it is not a time, or an empty string.
- Times use 24-hour format, tabular figures.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label` (the placeholder is not a name), exposing `aria-valuenow`, `aria-valuemin` and `aria-valuemax` in minutes after midnight (`aria-valuenow` is left out when empty or not a time) and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter writes the time out and submits the form; a disabled or read-only field does not step.
