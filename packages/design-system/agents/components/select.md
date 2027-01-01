# Select

Choose one option from a list that opens on demand.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/select/select.d.ts`.

Exports: `Select`, `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectSeparator`, `SelectTrigger`, `SelectValue`.

- Select for more than 5 options, RadioGroup for fewer.
- The open list marks the current value with a check. Unavailable options stay in the list, disabled, with the reason.
- For an optional select pass `onClear` to the trigger and empty the value there (`''` shows the placeholder again): with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. A disabled, read-only or loading trigger has no ✕. Pass `onClear` always, not only while there is a value: the ✕ hides itself without one.
- The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Doctor".
- With `onClear` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
- In forced colors (Windows contrast themes) the ✕ takes the text colour.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline while the list is open.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an unavailable option is grey.
- In forced colors (Windows contrast themes) the separator between groups is drawn in the text colour.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
- Accessibility: A Radix `combobox` trigger opening a `listbox` of `option`s: Enter, Space or ↓ opens it, arrow keys move, Enter picks; disabled options stay listed and cannot be picked. `aria-invalid` and `aria-required` reach the trigger, which a Field label names. The ✕ is a button beside the trigger, named with the field, not in the tab order; Delete or Backspace on the trigger clear the value, and focus stays on the trigger.
