# MultiSelect

Pick several values from a searchable list; the picks show as removable chips.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/multi-select/multi-select.d.ts`.

Exports: `MultiSelect`.

- Up to about 7 options: a Checkbox list (or a ToggleGroup for short labels in a row). From 8, or when search helps: MultiSelect. One value: Select or Combobox.
- Picks show as chips in the field: three, then "+N more". Each chip's × removes it without opening the list; Backspace on the field removes the last one.
- The list stays open while people pick; the search clears after each pick and picked options stay in place, checked. The footer shows the count and Clear.
- `max` disables the other options once it is reached and says so in the footer.
- Free text only with `creatable` (tags): an "Add "…"" row appears when nothing matches exactly. Without it, values come only from `options`.
- An option takes one muted second line in `description`: a place, a count. An unavailable option stays listed with `disabled` and the reason in `description`; ↑ ↓ stop on it, Enter and a press do nothing. One that is already picked stays live, so it can be unchecked, and cannot be picked again. The rows that `max` disables are skipped.
- After each change of the search, a pick that empties it included, the list is at its top and the `Add` row is highlighted, else the first result that can be picked, else the first disabled one. A "Selected" row is never highlighted by itself: the arrow keys and the pointer reach it.
- Every picked value without a row in `options` (a created tag, a record outside the results) is listed first, checked, under "Selected", so it can be unchecked there. Give its text in `valueLabels`.
- For records on a server, give `onQueryChange`: the rows are then the product's, shown as `options` passes them, unfiltered. It gets the trimmed text 300ms after the last keystroke, and `''` at once when the search is emptied (a pick empties it) or the popup closes with text in it. Pass the rows back with `resultsFor`, the query they answer; before any typing, the rows for `''` (recent ones) or none, which shows "Type to search". There is no "load more": people narrow the search.
- Rows that do not answer the text in the search are stale: grey from the first changed keystroke, none highlighted, Enter and a press pick nothing, and there is no `Add` row. A late answer to an old query stays stale, and one that lands after the current answer changes nothing. After 300ms more, "Searching…" replaces them. The "Selected" rows are picks, not results: they stay and can be unchecked. While "Searching…" or a failure shows, every pick is listed there.
- Set `error` when a search fails and turn it off when it starts again: the list shows "Could not search." and, with `onRetry`, a Retry button, and no empty text.
- Words come in `labels` (remove, noResults, selectedOption, selected, more, upTo, add, clear, selectedGroup, resultsGroup, typeToSearch, searching, searchFailed, retry, results).
- In forced colors (Windows contrast themes) a stale row and stale words are in the disabled colour.
- In forced colors (Windows contrast themes) a disabled option is in the disabled colour, its second line too.
- Wrap it in FieldControl like any field; errors show under it (form validation rule).
- In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) each chip has an edge.
- In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
- In forced colors (Windows contrast themes) an option that cannot be picked is grey.
- In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
- In forced colors (Windows contrast themes) the chevron and option icons take the text colour around them, so they are grey where the text is grey.
- Accessibility: The trigger is a button with `role="combobox"` and `aria-expanded`, named by `aria-label` or a Field label; the chip × is a pointer shortcut hidden from assistive tech, so keyboard users remove with Backspace on the closed trigger or by unpicking in the list; Enter, Space or ↓ opens a popover (a `dialog` named like the search input) with a search input and a `listbox` whose options carry `aria-checked` and the hidden text "selected" (`labels.selectedOption`); ↑ ↓ and typing move the highlight, which the search names through `aria-activedescendant`, Enter toggles it and the list stays open, Escape closes; focus goes to the search on open, back to the trigger on close and to the search after Clear; while `loading` the trigger keeps focus, is `aria-busy` and `aria-disabled` and does not open. A disabled option has `aria-disabled` unless it is picked (then it can be unchecked), stays in the arrow-key order and reads its reason with its label. Picks without a row are options of a group named by `labels.selectedGroup`. In a server list stale rows are `aria-disabled` and the search does not name them. "No results", "Type to search", "Searching…", the failure and the count of new results (heard, not seen) are announced politely: they appear inside a `role="status"` that is already mounted; Tab from the search reaches Retry, which puts focus back in the search; the selected count is not announced.
