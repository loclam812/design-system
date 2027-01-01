# List

A short stack of items to open, act on or pick: one Tab stop, arrow keys, and → into each ⋯ menu.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/list/list.d.ts`.

Exports: `List`, `ListItem`.

- Use it for items with a title and a little detail. Many columns, sorting or bulk actions are a Table; the split view's queue is a SplitList.
- One mode per list: display, navigable (items with `href`, or with `asChild` and the router's link as the child), or selectable (`selectionMode`). An item may carry one ⋯ `actions` menu; selectable items carry none.
- The list is one Tab stop: ↑ ↓, Home and End move between items; → moves into the ⋯ menu and ← back (swapped in right-to-left inside DirectionProvider). Enter opens; Space picks (Enter too in single mode).
- A row that opens something ends in an arrow, unless it has a ⋯ menu there.
- Several picks show a checkbox look and the whole row toggles; a single pick shows a fill and a check.
- Pass about 20 items, then `onShowMore`; set `showingMore` while it loads. Focus moves to the first new item once it loads, unless it has moved on. A removed item fades out and focus moves to the next item, else the previous, else the empty state. A row that loses its link or ⋯ menu while it has focus keeps the focus.
- Loading shows skeleton rows; with no items it shows `empty` (an EmptyState).
- It lays out by its own width (an `@container`), so give it a width: inside a shrink-to-fit parent (a centred grid cell) it would collapse.
- A List of videos or images: rows are links (every item needs an address, one that opens in a Dialog too) with a MediaThumbnail, 16/9 or 1/1 and never 9/16, as `leading`; set `loadingThumbnail` to that shape. The thumbnail keeps its own mark and size.
- In forced colors (Windows contrast themes) the selected row in single selection shows a Highlight bar at its start, GrayText when the row is disabled.
- In forced colors (Windows contrast themes) icons, the leading one included, take the text colour of their row.
- Accessibility: A list with selectable rows, links or actions is one Tab stop; ↑ ↓, Home and End move between rows; a static list has no Tab stop. A selectable list is a `listbox` named by `aria-label` or `aria-labelledby`, of `option`s with `aria-selected` (`aria-multiselectable` for several), and Space picks. The ⋯ menu button is named by `actionsLabel`; ← → move into and out of it. Show more is `loading` while it fetches and, when it brings items, focus moves to the first new one so it survives the button leaving (to the last item when the last page is empty), unless focus has left the list or sits on a row. Loading is `status` text.
