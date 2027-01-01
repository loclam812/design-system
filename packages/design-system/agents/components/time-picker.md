# TimePicker

Pick a time from a list of slots, some of which can be unavailable.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/time-picker/time-picker.d.ts`.

Exports: `TimePicker`.

- Shows real slots, not a free clock. Booked slots are visible but disabled and struck through, so people see why a time is missing. For a free time, such as opening hours, a TimeField.
- Slot length comes from what is being booked (15 minutes in the demo).
- Times use 24-hour format, tabular figures.
- Arrow keys move between free slots (left and right by one, up and down by a row; ← → swap in right-to-left inside DirectionProvider), Home and End jump to the first and last free slot.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the chosen slot is filled; a booked chosen one has a grey edge.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the clock icon takes the text colour of the trigger.
- Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label; the popup is a `dialog` named like the trigger (the Field label, `aria-labelledby` or `aria-label`), else "Time" (`labels.popup`); opening puts focus on the selected slot, else the first free one; the slots are a `listbox` named "Time slots" (`labels.slots`) of `option` buttons with `aria-selected`, one Tab stop; the arrow keys, Home and End move between free slots; a booked slot is `disabled`, named "09:00 booked" (`labels.booked`) and struck through, so it is not colour alone; Escape closes and returns focus to the trigger; the clock icon is hidden.
