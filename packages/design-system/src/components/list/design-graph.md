# Design graph: list

## 1. Job

People scan a short stack of items of one kind (people, files, connected apps, things to review), open one, act on
one, or pick some, when a Table would be too heavy and Cards too loose. Places:

- `apps/showcase/src/layouts/dashboard-page.tsx`: the "To review" card becomes a list of items that link to their
  queues ("7 returns", "2 reviews to answer") (assumed).
- `apps/showcase/src/layouts/settings-page.tsx`: a "Connected apps" section lists apps with a ⋯ menu each
  (Disconnect) (assumed).
- `apps/showcase/src/examples/team/team-example.tsx`: the invite dialog picks people to notify from a selectable list
  (assumed).

Requested by issue #15; states from its attached `motion-states.md` (List / ListView, selectable).

## 2. Existing pieces

- `SplitList` / `SplitListItem`: fits partly. Rows are links with roving focus, but it is built for the split view's
  queue pane: one title, one meta line, one Badge, no selection, no row actions.
- `Table`: fits partly for many columns; too heavy for one title and a meta line, and needs 560px.
- `Card` per item: wrong; one card per item is heavy and loses the sense of one list.
- `DescriptionList`: wrong; it pairs labels with values, not items.

SplitList fits partly, so the first hard cell is "a new piece or SplitList".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Mode | display, navigable (rows are links), selectable (single or several) | apps, queues, people to notify |
| Row content | leading (Avatar or icon), title, description, trailing (meta, Badge, ⋯ menu) | "Slack · Connected 3 days ago" |
| Count | 0, 1, about 10, hundreds | a workspace with 200 people |
| Content | short, long title, German length | "Buchhaltungsexport (DATEV)" |
| Interaction | rest, hover, focus-visible, pressed, selected, selected + hover, disabled | |
| Change | an item removed, an item added | disconnecting an app |
| Data | loading, loading more, empty, error | |
| Container width | wide, below 480px, 320px | a narrow card |
| Input method | pointer, keyboard, screen reader, touch | |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| list, no focus | Tab | focus on the first item (or the selected one); the list is one Tab stop |
| an item focused | ↑ ↓ (Home, End) | focus moves to the previous or next item |
| an item focused | → | focus moves to its ⋯ menu; ← comes back |
| navigable item | click or Enter | opens its destination |
| selectable item | click, Space (Enter in single mode) | toggles selected; single mode clears the others |
| any item | pointer over / press | hover and pressed fills; a selected item keeps its fill on hover |
| an item | removed by the product | fades out (exit token); focus moves to the next item, else the previous, else the empty state |
| loading | items arrive | skeleton rows give way to the items |
| more exist | Show more | the next items append; the button shows loading; focus moves to the first new item, unless it has left the list or sits on a row |
| list | no items | EmptyState |
| disabled item | any | no change; skipped by the arrow keys |

## 5. Distinct states

### display

```
┌───────────────────────────────────┐
│ (S) Slack        Connected 3d ago │  leading, title + description, trailing meta
│ (G) Google Drive Connected today  │
└───────────────────────────────────┘
```

### navigable

```
│ ↩ Returns                     7 › │  row is a link
│ ★ Reviews to answer           2 › │
```

### with an action

```
│ (S) Slack  Connected 3d ago     ⋯ │  one DropdownMenu per row
```

### selectable, several

```
│ ☑ (AH) Anna Hahn    Admin         │  Checkbox look, the whole row toggles
│ ☐ (CO) Chidi Okafor Doctor        │
```

### selected, single

```
│ ✓ Weekly          Every Monday    │  selected fill + check
│   Monthly         First Monday    │
```

### loading

```
Skeleton rows ×3, role=status "Loading"
```

### empty

```
EmptyState: No apps connected yet  [Browse apps]
```

### below 480px

```
│ (S) Slack                       ⋯ │  description wraps under the title; trailing meta moves under it
│     Connected 3d ago              │
```

Other combinations:
- hundreds of items: same as display; about 20 show, then Show more.
- disabled item: same as display, faded, no hover, skipped by the arrow keys.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or SplitList

Why hard: SplitList already has rows, links and roving focus.

- a. A `List` with `ListItem` for general lists (display, navigable, selectable, with one action); SplitList stays
  the split view's queue pane. Cost: two list pieces; the rules say which is which.
- b. Grow SplitList into the general list. Cost: the queue pane's rules (one Badge, URL per row) leak into every list.

Recommendation: a.

### 2. Modes in one piece

Why hard: links, selection and actions each want their own keyboard model.

- a. One `List` with `selectionMode` none, single or multiple; a `ListItem` with `href` is a link; one `actions` menu
  per item. Display, navigable and selectable never mix in one list.
- b. Separate `NavList`, `SelectList`, `ActionList`. Cost: three names, three keyboard models.

Recommendation: a.

### 3. Keyboard

Why hard: one Tab stop per row and per ⋯ makes long lists slow by keyboard.

- a. The list is one Tab stop; ↑ ↓ move between items; → moves into the item's ⋯ menu and ← back; Enter opens, Space
  toggles.
- b. Native Tab order: each link and each ⋯ is a Tab stop. Cost: 40 Tab stops for 20 items with menus.

Recommendation: a.

### 4. Selected look

Why hard: a fill alone is easy to miss; checkboxes everywhere add noise to single choice.

- a. Several: a checkbox look at the start, the whole row toggles. Single: a selected fill and a check at the end.
- b. A fill for both. Cost: several picks are hard to count at a glance.

Recommendation: a.

### 5. Long lists

Why hard: hundreds of rows must not load at once.

- a. About 20, then Show more appends the next page (like Timeline); the product fetches.
- b. Pagination. Cost: pages for a list inside a card feel heavy.
- c. Virtual scrolling. Cost: a large piece of its own; out of scope.

Recommendation: a.

### 6. Removal

Why hard: a row that vanishes makes the list jump and loses focus.

- a. A removed item fades out with the exit tokens; focus moves to the next item, else the previous, else the empty
  state (as Tag does).
- b. No motion; focus is the product's job. Cost: focus lost to the body.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `List` and `ListItem`; SplitList stays for the split view. Recommended: 1a.
2. One List with `selectionMode`; an item with `href` is a link; one ⋯ `actions` menu per item; modes never mix.
   Recommended: 2a. Added 2026-12-22: `asChild` renders the router's link as the row.
3. One Tab stop; ↑ ↓ between items; → into the ⋯ menu, ← back; Enter opens, Space toggles. Recommended: 3a.
4. Several: checkbox look, whole row toggles; single: fill and check. Recommended: 4a.
5. About 20 items, then Show more. Recommended: 5a.
6. Removed items fade out; focus to the next, else previous, else empty. Recommended: 6a.
7. Item anatomy: leading (Avatar or icon), title, optional description (one line, truncates), trailing (meta text,
   Badge or the ⋯ menu). Assumed. Changed 2026-12-22 after the first real use: a title takes up to two lines;
   from 0.5.0 a description does too.
8. Loading shows skeleton rows with a status; empty shows an EmptyState the product passes. Assumed.
9. Drag to reorder and swipe actions are out of scope. Assumed.
10. Words come in `labels` (show more, loading). Assumed.
11. Demos: the dashboard's "To review" list, Connected apps in Settings, people to notify in the Team invite.
    Assumed.
