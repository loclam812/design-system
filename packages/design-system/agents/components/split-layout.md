# SplitLayout

A review queue beside the open record: a list pane and a detail pane that scroll on their own, one pane on narrow screens.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/split-layout/split-layout.d.ts`.

Exports: `SplitLayout`, `SplitList`, `SplitListItem`.

- Use it when people work through many records one after another and act on each (a review queue, an inbox). To find one record, use ListLayout and a detail page.
- The page h1 sits outside both panes (visually hidden with `sr-only` when the list title repeats it), so it stays when one pane shows; the list title is an h2 and the record title an h2.
- `list` holds a SplitList of SplitListItems, links that put the record in the URL; `listHeader` holds the title with the count and a search. The list pane is 320px wide; the detail takes the rest.
- `children` is the open record, or an EmptyState ("Choose an item to review it") when none is open; never open the first row by itself. With an empty queue, render no children: the list then takes the full width with its own EmptyState.
- The page moves focus, not the component: after choosing a row, focus the record heading; after Back (below 768px), focus the open row, which stays marked. The list is one Tab stop; the arrow keys, Home and End move between rows.
- With a filter on, the next record comes from the rows shown; when the open record is outside the filter, say so above it; when no row matches, show an EmptyState with Clear filter, which moves focus to the search.
- Below 768px one pane shows: the list, or the record when `detailOpen`. Pass the "Back to …" link in `back`, for example `<Link href="#inbox">Back to inbox</Link>`; the frame shows it only then.
- An action that removes the record from the list opens the next one, moves focus to its heading and shows a toast; after the last one, the list shows its EmptyState.
- The record pane reads and acts; editing opens a Dialog or the form page, so moving to another row never loses input.
- In forced colors (Windows contrast themes) the open SplitListItem shows a Highlight bar at its start.
- Accessibility: The list pane is a `section` (region) named by `listLabel`; SplitList is a `ul` of links, one Tab stop (the open row, else the first), where ↑ ↓ Home End move between rows and the open row has `aria-current="page"`; below 768px the pane that is not shown is `display: none`, so it leaves the tab order and the accessibility tree; the component does not move focus to the record heading or back to the row, the page does.
- **SplitListItem**: One title, one meta line and at most one Badge; the title truncates, never wraps the row taller.
- **SplitListItem**: Mark the open record with `current`; keep the row a link so every record has a URL.
