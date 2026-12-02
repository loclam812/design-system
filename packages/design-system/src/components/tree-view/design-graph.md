# Design graph: tree view and expandable table rows

## 1. Job

People move through things that nest (folders, categories, permissions) to open or pick one or several, and in a
table they open a row to see what it holds (an order's line items) without leaving the list. Places:

- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: the Documents tab gains a folder tree
  (Lab reports, Referrals, Letters) beside the files (assumed).
- `apps/showcase/src/examples/team/team-example.tsx`: a role's permissions as a checkbox tree, where a section is
  partly checked when some of its permissions are (assumed).
- `apps/showcase/src/layouts/list-page.tsx`: an order row opens to show its line items (assumed).

Requested by issue #15; states from its attached `motion-states.md` (TreeView and tree table).

## 2. Existing pieces

- `Accordion`: fits partly for one level of sections; no selection, no keyboard tree, deeper levels nest poorly.
- `List`: fits partly for one level of items; no hierarchy.
- `Checkbox` with indeterminate: fits as the check of a tree item; it does not cascade.
- `Table`: fits for the table, but rows cannot open.

Accordion and List fit partly, so the first hard cell is "a new piece or nested Accordion and List".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Depth | 1, 3, 6 levels | Documents › 2026 › Lab reports |
| Count | a few, hundreds under one parent | 300 files in a folder |
| Mode | navigate (open one), single pick, several picks with cascade | a folder, a category, permissions |
| Item state | collapsed, expanded, selected, checked, partly checked, disabled | |
| Children | known, loaded on expand, failed to load | a server folder |
| Content | short, long label, German length | "Überweisungen an Fachärzte" |
| Table row | closed, open, opening with loading | an order and its items |
| Container width | wide, below 480px, 320px | a side pane |
| Input method | pointer, keyboard, screen reader, touch | |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| tree, no focus | Tab | focus on the selected item, else the first; the tree is one Tab stop |
| an item focused | ↑ ↓, Home, End | the previous or next visible item |
| a closed parent | → or its chevron | it opens (chevron turns, children fade in); with children not loaded, a loading row shows |
| an open parent | → | focus to its first child |
| an open parent | ← or its chevron | it closes |
| a child | ← | focus to its parent |
| an item | Enter or click (navigate, single) | it is selected; `onAction` runs |
| an item (several) | Space or its check | it toggles, with all its descendants; parents become checked, partly checked or unchecked |
| loading children | they arrive / fail | the children show / an inline error with Retry |
| table row, closed | its chevron, or Enter on it | the detail row opens under it |
| table row, open | its chevron | the detail row closes |

## 5. Distinct states

### navigate

```
▾ Documents
   ▸ 2025
   ▾ 2026
      ▣ Lab reports            selected: fill + left bar
        Referrals
```

### several picks with cascade

```
▾ ◩ Orders                     partly checked
     ☑ View orders
     ☐ Refund orders
▸ ☑ Customers                  checked (all inside)
```

### loading and failed children

```
▾ Archive
     ◌ Loading…
▾ Old letters
     Could not load. [Retry]
```

### expandable table row

```
│ ▾ │ ORD-1021 │ Ana Weber │ € 84.00 │
│   │ 2 × Linen shirt   € 58.00      │  detail row, full width
│   │ 1 × Belt          € 26.00      │
│ ▸ │ ORD-1022 │ Jonas…   │ € 129.50 │
```

### empty

```
EmptyState: No folders yet
```

Other combinations:
- long label: truncates; the full label shows in a Tooltip on focus and hover.
- below 480px: same as each state; the indent per level shrinks from 16px to 12px.
- disabled item: faded, skipped by the arrow keys, cannot be picked.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or nested Accordion and List

Why hard: nesting existing pieces looks cheaper.

- a. A `TreeView` (the ARIA tree pattern) with one keyboard model for any depth. Cost: one more component.
- b. Accordions holding Lists. Cost: a Tab stop per section, no picks across levels, no cascade.

Recommendation: a.

### 2. Data or JSX

Why hard: JSX children read naturally, but the tree needs the whole shape to cascade picks and move focus.

- a. An `items` prop of nested objects (`id`, `label`, `icon`, `children`, `hasChildren`, `disabled`).
- b. Nested `<TreeItem>` elements. Cost: cascade and focus need the shape the component cannot see until render.

Recommendation: a.

### 3. Picking

Why hard: several picks in a tree raise "does a parent pick its children?".

- a. `selectionMode` none (navigate), single, or multiple. In multiple, a parent's check toggles every descendant,
  and a parent shows checked, partly checked or unchecked from its descendants.
- b. Multiple without cascade. Cost: picking 30 permissions one by one.

Recommendation: a.

### 4. Children loaded on demand

Why hard: a server tree cannot load everything up front.

- a. `hasChildren` on an item without `children`; opening it calls `onLoadChildren(id)`; a loading row shows until
  the product passes the children, an error row with Retry if it fails.
- b. Everything up front. Cost: slow for big trees.

Recommendation: a.

### 5. Expandable table rows

Why hard: a row can open to a detail panel, or to child rows in the same columns (a tree table).

- a. A detail row: `TableRow` gains `expanded` / `onExpandedChange` and a `TableExpandCell`; a `TableDetailRow`
  under it spans every column (line items, a note). Cost: no hierarchy in the same columns.
- b. A tree table: child rows in the same columns, indented (`role="treegrid"`). Cost: a large piece with its own
  keyboard model; sorting and selection get hard.

Recommendation: a; a tree table can follow when a product needs it.

### 6. Motion

Why hard: a subtree that appears at once makes the list jump.

- a. The chevron turns (150ms) and children fade in (enter tokens); closing is instant. Reduced motion: no motion.
- b. A height animation for the subtree. Cost: measuring heights for deep trees; janky with hundreds of items.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written, in one pull request.

1. A new `TreeView` (ARIA tree). Recommended: 1a.
2. An `items` prop of nested objects. Recommended: 2a.
3. `selectionMode` none, single, multiple; multiple cascades with partly checked parents. Recommended: 3a.
4. `hasChildren` and `onLoadChildren` with loading and error rows. Recommended: 4a.
5. Table rows open to a detail row (`TableExpandCell`, `TableDetailRow`); no tree table yet. Recommended: 5a.
6. The chevron turns and children fade in; closing is instant. Recommended: 6a.
7. One Tab stop; ↑ ↓ Home End; → opens or moves to the first child; ← closes or moves to the parent; Enter acts;
   Space toggles a check. Assumed.
8. Indent 16px per level (12px below 480px); labels truncate with a Tooltip. Assumed.
9. Words come in `labels` (loading, error, retry, expand, collapse). Assumed.
10. Drag and drop is out of scope. Assumed.
11. Demos: the patient's document folders, a role's permissions in Team, order line items on the list page.
    Assumed.
