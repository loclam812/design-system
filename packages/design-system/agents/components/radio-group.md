# RadioGroup

Pick exactly one option from a short, always-visible list.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/radio-group/radio-group.d.ts`.

Exports: `RadioGroup`, `RadioGroupItem`.

- One choice from 2 to 5 options. More than 5: use Select.
- A disabled option says why, for example "fully booked".
- The group needs a name: inside Field it is labelled by the field label, otherwise pass `aria-label` or `aria-labelledby`.
- Accessibility: `role="radiogroup"` named by `aria-label`, `aria-labelledby` or the Field label; each item is a `radio` named by its `label` (a real `<label>`, so a click on it selects) and described by `description`; the arrow keys move focus and select, skipping disabled items.
- **RadioGroupItem**: Pass `label` so the whole label is clickable, not only the dot. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not select the item. With `label`, `className` styles the whole row; without it, the dot. Without `label`, name the item with `aria-label`.
- **RadioGroupItem**: In forced colors (Windows contrast themes) the chosen item shows a filled dot, grey when disabled; a disabled circle is not dimmed.
- **RadioGroupItem**: In forced colors (Windows contrast themes) an invalid circle has a 2px border; a valid one has 1px.
