# SearchField

Narrows the list on the page by text: waits for typing to stop, searches at once on Enter, clears with Escape.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/search-field/search-field.d.ts`.

Exports: `SearchField`.

- Use it to narrow what the page shows. To go somewhere from suggestions, use the CommandPalette; to pick a value, a Combobox. On a list page with filters, FilterBar holds it.
- The search runs 300ms after typing stops and at once on Enter; a slow server sets `searching`, and the field never locks.
- The clear button and Escape empty a filled field and keep focus there; Escape on an empty field passes on, so a dialog around it closes.
- Name it with `aria-label` or a Field label ("Search orders"); a placeholder is only an example.
- In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
- Accessibility: A native `type="search"` input (`role="searchbox"`), named by `aria-label` or a Field label; the clear button is named by `labels.clear` ("Clear search") and exists only while the field is filled; Enter searches at once, Escape empties a filled field and keeps focus in it, and on an empty field passes on to the dialog around it; IME composition is ignored; the search icon is hidden from assistive tech. `searching` swaps in a decorative Spinner and the result count is not announced, so the page announces both.
