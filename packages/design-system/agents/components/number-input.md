# NumberInput

An exact number in the person's own format: raw while typing, formatted on blur, stepped with the arrow keys.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/number-input/number-input.d.ts`.

Exports: `NumberInput`.

- Use it for exact numbers: prices, quantities, measurements, days. For an approximate value, a Slider; for 2-5 fixed values, a SegmentedControl.
- Shown raw while focused and formatted in the locale on blur ("1.234,50"); it accepts the locale's decimal separator. Pass `decimals` for money (2) and whole numbers (0): blur and Enter round the value to them and reports it through `onValueChange` before `onValueCommit`, so the shown and submitted numbers agree.
- The value is a number, `null` when empty (never 0), or `NaN` when the text is not a number. What people typed stays; the Field shows the error on submit ("Enter a number", "Enter 1 to 365").
- ↑ ↓ step by `step`, Shift ten steps, and never pass `min` or `max`; the scroll wheel never changes the value.
- `stepper` adds − and + for counts with a small range, such as seats; never for prices or measurements.
- The unit or currency code goes in `unit`, after the number, and in the label ("Price (EUR)").
- In a setting that applies on change, save in `onValueCommit` (blur, Enter, + or −) when the value is valid; otherwise put the last saved value back and say why with `toast.error`, as SettingsLayout rules.
- Wrap it in FieldControl like any field; `name` submits the plain number.
- The words of − and + come in `labels` (decrease, increase).
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label`, exposing `aria-valuenow` (left out when empty or not a number), `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter commits; the `stepper` buttons are named by `labels` (Decrease, Increase), skipped by Tab and never take focus from the field, and disable at the limits; the unit is read only if it is in the label.
