# FilterBar

Narrows a list: a search, filters that show their value and a ×, and Clear all; folds into a Sheet when narrow.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/filter-bar/filter-bar.d.ts`.

Exports: `FilterBar`, `FilterDateRange`, `FilterMultiSelect`, `FilterSelect`.

- Put it alone in ListLayout's `toolbar`, or above a SplitLayout list. For a search with no filters, use a SearchField.
- Filters apply at once; the search waits about 300ms after typing stops. A slow server shows the table loading; the bar never waits or locks.
- An active filter's trigger shows its value ("Status: Shipped", "Category: Shoes +1") and a × that removes it; focus returns to the trigger. Clear all removes every filter and the search, then focuses the search.
- Three kinds: FilterSelect (one of), FilterMultiSelect (any of) and FilterDateRange. A filter list gets a search from 8 options.
- Keep the values in the URL (search params) so a reload or a shared link shows the same list; the bar is controlled.
- The count stays in ListLayout's `summary`; pass `results` for the Sheet's "Show n results". No match: a TableEmpty with Clear filters, which also focuses the search through `searchRef`: the button goes away with the empty state.
- A filter whose options come from a server takes `loading`, and `error` with `onRetry`.
- In the Sheet, a FilterSelect with 8 options or more is a Combobox with a ✕ that takes it back to `allLabel`, named "Clear" and the filter's label.
- In forced colors (Windows contrast themes) that ✕ takes the text colour.
- Words come in `labels` (filters, clearAll, close, showResults); each filter takes its own `labels` (remove, search, loading, error, retry, noResults, selected, selectedOption, selectedGroup, clear, chooseEndDate, placeholder). FilterDateRange takes two locales: `locale` for the range in words, `calendarProps.locale` for the calendar.
- In forced colors (Windows contrast themes) the highlighted option has a Highlight outline inside; the check stays the mark for a chosen one.
- In forced colors (Windows contrast themes) icons take the text colour around them.
- Accessibility: the search is a `searchbox` named by `searchLabel`; each filter is a button that opens a popover (a `dialog` named by the filter's label) and carries its value in its name ("Status: Shipped"), followed by a button named "Remove <label> filter" that returns focus to that trigger; opening one focuses its search, or its list of options (named by the filter) when it has none, so ↑ ↓ and Enter pick; in a filter without a search, Tab moves only between the list and Clear and never leaves the popover; Escape closes a popover; picked options are `aria-checked` and add "selected" for screen readers; loading and error rows are `role="status"`; Clear all moves focus to the search, or to the first filter or "Filters (n)" when there is none; below 480px the filters fold into a "Filters (n)" button that opens a Sheet dialog.
