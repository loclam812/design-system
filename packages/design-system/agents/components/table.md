# Table

Dense rows with sorting, selection and a bulk-action toolbar.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/table/table.d.ts`.

Exports: `Table`, `TableBody`, `TableCell`, `TableDetailRow`, `TableEmpty`, `TableExpandCell`, `TableHead`, `TableHeader`, `TableLoading`, `TableRow`, `TableSelectCell`, `TableSelectHead`, `TableToolbar`.

- Presentation only. Sorting, filtering and data loading stay in each product; the table shows the sort direction and the selection.
- Selecting rows swaps the toolbar for bulk actions in the same slot (TableToolbar), so the table never moves.
- The header stays visible while the body scrolls (`stickyHeader` with `maxHeight`).
- A row that opens a record has one Link, on the cell that names the record (its name, or an ID such as an order number); a click anywhere else on the row does nothing, and every other action stays in the ⋯ menu. Give the record an address, one that opens in a Dialog or Sheet too; keep it in state only where no lasting address exists. Where the rows show as a List, the whole item is that link.
- Row actions sit in the last column behind a ⋯ menu.
- After a row is removed, the page moves focus to the next row's first control, else the previous row's, else the TableEmpty action or the table region; the menu or dialog trigger it would return to left with the row.
- Amounts, counts and other numbers: `numeric` on the TableHead and on its TableCells, so the column and its header align right.
- Filters above the table: a FilterBar in ListLayout's `toolbar`; it folds its filters into "Filters (n)" below 480px.
- The wrapper scrolls, so it is a focusable region that needs an accessible name (`aria-label` or `aria-labelledby`).
- While the data loads, TableLoading fills the body with skeleton rows, so the headers stay.
- No results after a search or filter: a TableEmpty row holding an EmptyState, so the headers stay. Nothing yet (first use): an EmptyState in place of the table.
- Row selection is the first column: TableSelectHead and TableSelectCell. The product keeps the selection; filtering to zero rows clears it.
- A row that holds more (an order's line items) opens a TableDetailRow under it with a TableExpandCell; the detail spans every column. Child rows in the same columns (a tree table) are not supported.
- In forced colors (Windows contrast themes) a selected row shows a Highlight bar at its start.
- Accessibility: the wrapper is a focusable `region` named by `aria-label` or `aria-labelledby`, so Tab reaches it and the arrow keys scroll it, and the `table` inside has the same name; headers are `th scope="col"`, a sortable one holds a button and sets `aria-sort`; a selected row sets `aria-selected`; the select checkboxes are named ("Select all rows", "Select <row>"); the expand button names its row and sets `aria-expanded` and `aria-controls`, and a closed detail row is `hidden`; TableLoading adds a `role="status"` text; TableToolbar announces the selected count in a polite live region; sort and chevron icons are hidden.
- **TableToolbar**: Words come in `labels` (selected: the count shown while rows are selected).
- **TableToolbar**: In forced colors (Windows contrast themes) the toolbar band has an edge.
