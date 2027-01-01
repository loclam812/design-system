# Input

Single-line text input and multi-line Textarea.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/input/input.d.ts`.

Exports: `Input`, `Textarea`.

- Disabled means it cannot change right now; the field's help text says why.
- Every focusable part has the same focus: a 2px ring with a soft glow, drawn inside where an edge would clip the glow. It is the library's signature; do not override it per product. A custom focusable element takes `focusRing`.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A native `input` or `textarea`, so its role, keys and `disabled` or `readonly` states are the browser's; it needs a name from a Field label or `aria-label` (a placeholder is not a name); `aria-invalid` is passed through and turns the border red.
