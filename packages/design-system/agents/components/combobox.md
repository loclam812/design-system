# Combobox

A searchable select for long or grouped lists.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/combobox/combobox.d.ts`.

Exports: `Combobox`.

- Use when the list is long (more than about 10) or needs search. It holds one value; for several, use MultiSelect.
- Controlled: once `value` has held a string, `undefined` means no pick and shows the placeholder.
- Group headers for categories; ↑ ↓ and Enter work without a mouse, and ↓ on the closed field opens the list.
- After each change of the search the first match that can be picked is highlighted, else the first disabled one, and the list is at its top. The `Use` row is highlighted only when nothing matches.
- An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing.
- Set `clearable` only on an optional field: with a value it shows a ✕ before the chevron, and Delete or Backspace on the trigger do the same. The value becomes `''`, as in a field never filled. A disabled, read-only or loading field has no ✕.
- The ✕ is named `labels.clear` (the word alone, default "Clear") and then the field, from the Field label, `aria-labelledby` or `aria-label`: "Clear Supplier".
- Set `creatable` when the list may lack the answer: typed text that is no option's label or value, in any case, gets a last row `Use "<text>"`, so Enter still picks the best match first.
- For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
- Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Use` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them.
- Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text. A retry for the empty search shows no "Searching…" while it runs.
- In a server list give `valueLabel`, the text of the chosen record, as it is often not among `options`. A row picked here keeps its label while it is the value.
- In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
- In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
- With `clearable` the trigger sits in a wrapper that follows a plain width class (`w-40`, `w-full`) or `flex-1` given to the trigger; a responsive or a percentage width and other layout classes (grid placement, margins) go on an element around the field.
- Words come in `labels` (clear, useValue, noResults, typeToSearch, searching, searchFailed, retry, results). `labels.noResults` receives the text that was searched and replaces `emptyText` once there is such a text.
- In forced colors (Windows contrast themes) the ✕ takes the text colour.
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and the check take the text colour around them, so they are grey where the text is grey.
- Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input named by `searchLabel` and a `listbox` of `option`s; focus goes to the search on open and back to the trigger on close; ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter picks it and Escape closes; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open; icons are hidden from assistive tech. The empty text is announced politely: it appears inside a `role="status"` that is already mounted. A disabled option has `aria-disabled`, stays in the arrow-key order and reads its reason with its label. The ✕ is a button named by `labels.clear` and the field, beside the trigger and not in the tab order; Delete or Backspace on the closed trigger clear the value, and focus stays on the trigger. In a server list stale rows are `aria-disabled` and the search names none of them; "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are in the same `role="status"`; Tab from the search reaches Retry, which puts focus back in the search.
