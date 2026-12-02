# Design graph: search field

## 1. Job

People type a few letters to narrow a list or find a record, see that the search is running, and clear it in one
step, by pointer or keyboard. Places:

- `packages/design-system/src/components/filter-bar/filter-bar.tsx`: FilterBar builds its own search (an InputGroup,
  a 300ms wait, a clear button); it would use SearchField instead.
- `apps/showcase/src/examples/lab-results/lab-results-example.tsx`: "Filter by patient" in the split view's list
  header is a hand-built InputGroup without a clear button.
- `apps/showcase/src/layouts/split-page.tsx`: the SplitLayout rule puts a search in the list header; the queue has
  none yet (assumed).

Requested by issue #15; states from its attached `motion-states.md` (SearchField).

## 2. Existing pieces

- `InputGroup` with `InputGroupIcon`, `Input type="search"` and `InputGroupClear`: fits partly. The parts are
  there, but each product wires the wait, Enter, Escape and the clear button itself, and there is no searching state.
- `FilterBar`'s search: fits fully inside FilterBar, but it is not a piece of its own.
- `Combobox`, `CommandPalette`: wrong; they pick from suggestions, not narrow a list by text.

InputGroup fits partly, so the first hard cell is "a new piece or the InputGroup recipe".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Value | empty, typing, filled | "ana" |
| Search timing | as people type, on Enter | a fast local list, a slow server |
| Data | idle, searching, no results (shown by the list) | a 2s server search |
| Interaction | rest, hover, focus-visible, disabled | |
| Keys | Enter, Escape (filled), Escape (empty) | Escape inside a Dialog |
| Container width | wide (up to 320px), below 480px, 320px | the split view's list pane |
| Content | short, long query, German placeholder | "Patientin oder Auftragsnummer" |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| empty | type | the text shows at once; the search runs 300ms after typing stops; the clear button appears |
| typing | Enter | the search runs at once (the wait is skipped) |
| filled | Escape, or the clear button | empty; the search runs with ""; focus stays in the field |
| empty | Escape | nothing happens here; Escape reaches the dialog or sheet around it |
| any | searching starts | the leading icon becomes a spinner (after 300ms, so fast searches never flash it); the field stays usable |
| searching | results arrive | the search icon returns |
| disabled | any | no change |

## 5. Distinct states

### empty

```
[🔍 Search orders            ]       InputGroup + Input type=search
```

### filled

```
[🔍 ana                    × ]       clear button
```

### searching

```
[◌  ana                    × ]       Spinner in place of the icon
```

### disabled

```
[🔍 Search orders            ]       disabled look
```

Other combinations:
- below 480px: same as each state, full width of its container.
- focus-visible: same as each state with the shared focus ring.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or the InputGroup recipe

Why hard: the parts exist, and a new piece costs a name.

- a. A `SearchField`: the icon, the input, the clear button, the wait, Enter, Escape and the searching state in one
  piece; FilterBar uses it inside. Cost: one more component.
- b. A rule for the InputGroup recipe. Cost: every product rewires the wait and the keys; the lab results field
  already lacks its clear button.

Recommendation: a.

### 2. When the search runs

Why hard: searching on every key floods a server; searching only on Enter feels slow on a local list.

- a. As people type, 300ms after they stop (like FilterBar), and at once on Enter.
- b. Only on Enter. Cost: a local list does not narrow as people type.
- c. A prop to choose. Cost: two behaviours to keep right; most products want a.

Recommendation: a. A slow server shows `searching`; the field never waits.

### 3. Escape

Why hard: Escape clears a search, but inside a dialog it also closes the dialog.

- a. Escape clears a filled field and stops there; on an empty field it passes on, so the dialog closes.
- b. Escape always clears and never passes on. Cost: a search in a dialog traps Escape.
- c. Escape does nothing. Cost: a common habit breaks.

Recommendation: a.

### 4. Suggestions

Why hard: search-as-you-type often grows a suggestion list.

- a. No suggestions in SearchField: it narrows the list on the page. Going somewhere from suggestions is the
  CommandPalette; picking a value is a Combobox.
- b. A suggestions popover. Cost: overlaps CommandPalette and Combobox; a second listbox to keep right.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `SearchField`; FilterBar uses it inside. Recommended: 1a.
2. Search 300ms after typing stops, and at once on Enter. Recommended: 2a.
3. Escape clears a filled field; on an empty field it passes on. Recommended: 3a.
4. No suggestions; CommandPalette and Combobox keep that job. Recommended: 4a.
5. `searching` swaps the leading icon for a Spinner (with its 300ms delay); the field stays usable. Assumed.
6. Words come in `labels` (clear, searching), and the accessible name from `aria-label` or a Field label. Assumed.
7. The field grows to 320px in a toolbar and takes the full width below 480px, as ListLayout already rules.
   Assumed.
8. Demos: FilterBar keeps working on SearchField; lab results gets SearchField with its clear button; the split
   queue gets a search in its list header. Assumed.
