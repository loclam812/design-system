# Design graph: command palette

## 1. Job

People in any product press ⌘K (Ctrl+K off macOS), or click the app bar search, to jump to a page, open a record
or run an action by typing a few letters, without leaving the keyboard. It is a shared mechanism: the product
supplies the pages, records and actions. Places:

- The clinic demo: `apps/showcase/src/examples/_shared/clinic-shell.tsx` has an app bar field "Search the
  practice" that does nothing yet; it opens the palette (pages, patients, "New appointment").
- `apps/showcase/src/demos/app-shell/default.tsx`: its search field already says "Search patients (⌘K)"; the
  AppShell rule promises "global search (⌘K)" and no piece delivers it.
- A neutral demo on the component page: an admin app with pages, customers and orders, and actions such as
  "Create order" and "Invite teammate" (assumed, not in the repo yet).

## 2. Existing pieces

- `Combobox`: fits partly. It is built on `cmdk` (search, ↑ ↓, Enter, groups) inside a Popover, but it is a form
  field that picks one value and shows it in its trigger. A palette picks nothing: it navigates or runs and closes.
- `Dialog`: fits for the frame (modal, focus trap, Esc, focus return), not for the list.
- `InputGroup` + `Input`: fits for the look of the app bar trigger, not for the results.
- `DropdownMenu`: wrong. A menu lists actions for one thing and has no search.

Combobox fits partly, so the first hard cell is "a new piece or reuse Combobox".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | short item, long title with a meta line, a shortcut hint, German length | "Rechnung an Firma Müller senden" |
| Count | empty query, 0 results, a few, many (more than about 8 per group) | "zz" finds nothing |
| Groups | one group, several (Pages, Records, Actions), recent items | recent first |
| Data | local items filtered as you type, remote records (loading, error), both | records come from a server search |
| Container width | wide (a centred dialog), below 640px, 320px | a phone |
| Interaction | open by shortcut or click, typing, ↑ ↓, Enter, Esc, pointer hover | |
| Input method | keyboard, screen reader, touch, pointer | the count of results is announced |
| Platform | macOS (⌘K), Windows and Linux (Ctrl+K), focus inside a text editor that owns ⌘K | a rich text link shortcut |
| Mode and theme | light, dark, tenants, reduced motion | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| closed | ⌘K / Ctrl+K anywhere, or click the app bar trigger | open with an empty query, focus in the search field |
| closed | ⌘K while a focused editor handled it (default prevented) | stays closed |
| open, empty query | — | recent items and suggested actions, or a one-line hint when the product has none |
| open | type | local results update at once; remote records show loading, then results |
| open | type, nothing matches | "No results for …", with the query echoed |
| open, remote records | the search fails | an inline error row with Retry; local results stay |
| open | ↑ ↓ | moves the active item; it scrolls into view |
| open | Enter or click on an item | closes, then navigates or runs; focus goes to the new page or back to the trigger |
| open | Enter on an action that needs a confirm or more input | closes, then the product opens its AlertDialog or Dialog |
| open | Esc, the scrim, or ⌘K again | closes; focus returns to where it was |

## 5. Distinct states

### open, empty query

```
┌──────────────────────────────────────┐
│ 🔍 Search pages, records, actions…   │ Input
├──────────────────────────────────────┤
│ Recent                               │ group heading
│  ◷ Order 1031 · Ana Weber            │
│  ◷ Customers                         │
│ Actions                              │
│  + Create order                ⌘N    │ shortcut hint
│  + Invite teammate                   │
└──────────────────────────────────────┘
  Dialog, centred, 560px
```

### open, typing with results

```
│ 🔍 ana                               │
│ Pages                                │
│  ▸ Analytics                         │
│ Records                              │
│ ▍ Ana Weber · Customer       active  │ highlighted row
│  Order 1031 · Ana Weber              │
```

### loading remote records

```
│ 🔍 ana                               │
│ Pages                                │
│  ▸ Analytics                         │
│ Records                              │
│  ◌ Searching…                        │ Spinner row, polite
```

### no results

```
│ 🔍 zz                                │
│        No results for "zz"           │ EmptyState, compact
│   Try another word or a shorter one. │
```

### remote search failed

```
│ Records                              │
│  ⚠ Could not search records. [Retry] │ inline row, Button
```

### below 640px

```
┌────────────────────────────┐ top of screen
│ 🔍 Search…        [Cancel] │ full width
│ results fill the height    │
└────────────────────────────┘
```

Other combinations:
- many results: same as typing with results; each group shows its first items and the list scrolls.
- long titles: same as typing; the title truncates and the meta line stays on one line.
- dark mode, tenants: same as open; tokens only.
- touch: same as below 640px; Cancel closes, as Esc would.

## 6. Hard cells

### 1. A new piece or reuse Combobox

Why hard: both search a list with `cmdk`; one more component must earn its place.

- a. A `CommandPalette`: `cmdk` inside a Dialog, with groups, items, an empty state, loading and error rows. Cost:
  one more component.
- b. Combobox opened by ⌘K, anchored under the app bar. Cost: a form field that shows a chosen value, bent into
  navigation; no full-screen phone layout.
- c. Each product composes Dialog and `cmdk` itself. Cost: the improvised palettes this library exists to stop.

Recommendation: a. Same engine as Combobox, a different job (go or run, not pick).

### 2. The app bar trigger

Why hard: an inline field that grows a dropdown is familiar, but it fights the phone layout and duplicates the
palette.

- a. The AppBar search slot holds a button that looks like a search field ("Search…" and the ⌘K hint) and opens
  the palette. Cost: no typing in the bar itself.
- b. A real input in the bar that shows results in a popover under it. Cost: two search surfaces, and no room on a
  phone.

Recommendation: a. One surface everywhere; the hint teaches the shortcut.

### 3. Who filters

Why hard: pages and actions are known up front; records live on a server.

- a. The palette filters the items it is given as people type; a group marked as remote is not filtered, the
  product fetches it and the palette shows its loading and error rows. Cost: the product debounces its own fetch.
- b. The product filters everything. Cost: every product re-implements matching and ranking.

Recommendation: a.

### 4. The empty query

Why hard: an empty list looks broken, a long one is noise.

- a. Show recent items and a few suggested actions supplied by the product; a one-line hint when it has none.
- b. Show nothing until the first letter. Cost: people do not learn what the palette can do.

Recommendation: a, with at most 5 recent items.

### 5. Actions that need a confirm or more input

Why hard: some actions are destructive or need a value (assign to someone).

- a. The palette closes, then the product opens its AlertDialog or Dialog. One level only.
- b. Nested pages inside the palette ("Assign to › person"). Cost: a navigation model inside a dialog, Back,
  breadcrumbs; much more to get right.

Recommendation: a for now; nested pages only if a real product needs them.

### 6. Narrow widths

Why hard: a centred 560px dialog leaves no room for results above a phone keyboard.

- a. Below 640px the palette fills the width at the top of the screen with a Cancel button, and results take the
  rest of the height.
- b. The same centred dialog, narrower. Cost: the keyboard hides most results.

Recommendation: a.

### 7. The shortcut

Why hard: ⌘K is also "insert link" in many editors, and Ctrl+K differs by platform.

- a. Listen on the document for ⌘K on macOS and Ctrl+K elsewhere; skip when the event was already handled
  (`defaultPrevented`); the trigger shows the platform's keys.
- b. Never open while focus is in any text field. Cost: the shortcut feels dead in a form.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A `CommandPalette` on `cmdk` inside a Dialog; Combobox keeps picking values. Recommended: 1a.
2. The AppBar search slot holds a field-looking button with the ⌘K hint that opens the palette. Recommended: 2a.
3. The palette filters local items; remote groups are fetched by the product and shown with loading and error
   rows. Recommended: 3a.
4. An empty query shows up to 5 recent items and suggested actions, or a one-line hint. Recommended: 4a.
5. Actions that need a confirm or input close the palette and open the product's dialog; no nested pages.
   Recommended: 5a.
6. Below 640px the palette fills the width at the top with Cancel. Recommended: 6a.
7. ⌘K on macOS, Ctrl+K elsewhere, unless the event was already handled. Recommended: 7a.
8. Groups are Recent, Pages, Records and Actions, in that order. Assumed.
9. A group shows its first 8 matches; the list scrolls for more. Assumed.
10. The clinic shell and the AppShell demo use it, and the component page has a neutral admin demo (customers,
    orders, "Create order", "Invite teammate"). Assumed.
