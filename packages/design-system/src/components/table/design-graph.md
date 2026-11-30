# Design graph: Table empty row and selection column

## 1. Job

Staff who scan a list of records select rows for a bulk action, or see why a filtered list has no rows while the
column headers stay in view. Places:

- `apps/showcase/src/demos/table/select-sort-bulk.tsx`: the selection column with a select-all checkbox.
- `apps/showcase/src/demos/table/empty.tsx`: an EmptyState inside the table body after a search.
- `apps/showcase/src/examples/appointments/appointments-example.tsx`: the list page; today its empty result is an
  EmptyState in place of the table (`ListLayout` rule: "Children are the Table, or an EmptyState when nothing
  matches").

## 2. Existing pieces

- `TableCell` / `TableHead`: fit partly. The selection column overrides them with `w-10 pr-0`; the empty row
  overrides the cell with `h-auto p-0` and the EmptyState with `border-0`.
- `EmptyState` outside the Table, as `ListLayout` already prescribes: fits fully for the empty case, which makes
  "keep an in-table empty row at all" the first hard cell.
- `Checkbox` with `indeterminate`: fits fully for the control itself; only the cell around it is missing.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 0 rows, 1, typical, all selected | "3 selected" in the toolbar |
| Selection | none, some (indeterminate header), all | header checkbox shows a dash |
| Container width | wide, below 760px, below 480px | the table scrolls horizontally inside its wrapper |
| Data | loading, empty after filter, empty first use, error | "No appointments match" |
| Interaction | rest, hover row, focus-visible checkbox, disabled row | a locked record |
| Header | sticky (`stickyHeader`), not sticky | 300px max height |
| Input method | pointer, keyboard (Tab to each checkbox, Space), screen reader | "Select Anna Weber" |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| none selected | check a row | some selected |
| some selected | check the last unchecked row | all selected |
| some or all selected | check the header | all selected (from some), none (from all) |
| some selected | uncheck the last checked row | none selected |
| any selection | filter leaves 0 rows | empty, selection cleared |
| empty | clear the filter | none selected |
| any | data request fails | error (product shows an Alert above the table) |

## 5. Distinct states

### none selected

```
┌─────────────────────────────────────┐
│ [ ] │ Time  │ Patient    │ Status   │
│ [ ] │ 09:00 │ Anna Weber │ Badge    │
│ [ ] │ 09:30 │ Jan Koch   │ Badge    │
└─────────────────────────────────────┘
 selection cell: Checkbox, fixed narrow
```

### some selected

```
 TableToolbar: 1 selected  [Cancel]
┌─────────────────────────────────────┐
│ [-] │ Time  │ Patient    │ Status   │
│ [x] │ 09:00 │ Anna Weber │ Badge    │ <- TableRow selected
│ [ ] │ 09:30 │ Jan Koch   │ Badge    │
└─────────────────────────────────────┘
```

### empty after a filter, headers kept

```
┌─────────────────────────────────────┐
│ Time  │ Patient    │ Status         │
│                                     │
│      EmptyState (no border)         │
│      No appointments match          │
│      [Clear search]                 │
└─────────────────────────────────────┘
```

### empty, EmptyState in place of the table

```
 EmptyState (bordered)
 No appointments match
 [Clear search]
 (no table, no headers)
```

Other combinations:
- all selected: same as some selected because only the header checkbox changes (checked instead of dash).
- sticky header: same as none selected because the selection header cell sticks like every header cell.
- below 480px: same as none selected because the wrapper scrolls; the selection column stays first.
- first-use empty: same as one of the two empty states with a primary action (EmptyState rule).
- disabled row: same as none selected with the row's Checkbox disabled; the help text says why (product).

## 6. Hard cells

### 1. Keep an empty row inside the table

Why hard: `ListLayout` already says to swap the table for an EmptyState, while the Table demo puts one inside.

- a. One pattern: EmptyState replaces the table; delete the in-table demo and the `border-0` rule.
  Cost: the column headers disappear after a filter, so people lose the context of what they searched.
- b. Both, with a `TableEmpty` piece (a full-width row holding an EmptyState without border) for filtered results,
  and EmptyState in place of the table for first use.
  Cost: two patterns to choose from; the rules must say which is which.

Recommendation: b, with the rule "No results after a search or filter: TableEmpty, so the headers stay. Nothing
yet (first use): EmptyState in place of the table." It keeps the context, and the rule removes the choice.

### 2. The selection column

Why hard: the checkbox, its width, the select-all wiring and the labels are repeated by every product.

- a. A narrow cell only: `TableSelectCell` and `TableSelectHead` that size the column; the product still renders
  `Checkbox` with its own state and label.
  Cost: each product still wires select-all and indeterminate.
- b. Cells that render the Checkbox: `TableSelectHead` (props: checked, indeterminate, onCheckedChange, label) and
  `TableSelectCell` (checked, onCheckedChange, label). The library owns width, alignment and the checkbox.
  Cost: a slightly larger API; selection state still lives in the product (Table stays presentation only).
- c. A `selectable` prop on Table that manages selection itself.
  Cost: breaks the rule "Presentation only. Sorting, filtering and data loading stay in each product".

Recommendation: b. It removes the repeated markup without moving state into the Table.

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. Keep an in-table empty row for filtered results (`TableEmpty`), EmptyState in place of the table for first use.
   Recommended: 1b.
2. Selection cells render the Checkbox; selection state stays in the product. Recommended: 2b.
3. The selection column is always the first column. Assumed.
4. The header checkbox is labelled "Select all rows" by default, overridable for i18n. Assumed.
5. Filtering to zero rows clears the selection (the product does it; the rule says so). Assumed.

## Not in this graph

Tabs: `TabsContent` already has a 14px (`pt-3.5`) top gap and every use overrides it to 16px (`pt-4`). The fix is
the default value, not a new state: change the default to `pt-4` and drop the overrides.
