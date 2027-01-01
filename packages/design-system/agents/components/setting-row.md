# SettingRow

One setting that applies on change: title and description on the left, its control on the right.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/setting-row/setting-row.d.ts`.

Exports: `SettingRow`.

- Wrap the one control in FieldControl; for a Select, wrap the SelectTrigger.
- Use it for settings that apply on change (Switch, SegmentedControl, ToggleGroup, Select). Fields that wait for a Save button belong in a Field inside a FormSection.
- Title says what the setting is, in a few words; description says what changes when it is on, in one sentence.
- Stack rows directly inside a FormSection; rows are divided by a line, and the last row has none.
- When the row is too narrow, the control wraps under the text.
- Set `loading` while a change saves; on failure put the control back and show `toast.error`.
- Accessibility: built on Field: the title is the control's `<label>` (a click on it toggles a Switch) and the description is its `aria-describedby`; `loading` sets `aria-busy` on the control and blocks input while it keeps focus, with the spinner hidden from assistive tech; `contextualHelp` sits outside the label.
