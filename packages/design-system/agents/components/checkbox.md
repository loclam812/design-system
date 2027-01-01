# Checkbox

A yes/no choice, with an indeterminate state for select-all lists.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/checkbox/checkbox.d.ts`.

Exports: `Checkbox`.

- For independent options; each one can be on or off. A list of up to about 7; from 8, or when search helps, use MultiSelect.
- Indeterminate only on a parent "select all" when some children are checked.
- Pass `label` so the whole label is clickable, not only the box. An optional muted `description` sits under the label, outside the `<label>`: clicking it does not toggle the box. With `label`, `className` styles the whole row (for example `col-span-full`); without it, the box. Without `label`, name the box with `aria-label` or wrap it in your own `<label>`.
- In forced colors (Windows contrast themes) a disabled box is grey at full strength.
- In forced colors (Windows contrast themes) an invalid box has a 2px border; a valid one has 1px.
- Accessibility: role `checkbox`; Tab reaches it and Space toggles it; the indeterminate state is exposed as `aria-checked="mixed"`; `aria-invalid` marks an error. `label` names it and `description` is linked with `aria-describedby`.
