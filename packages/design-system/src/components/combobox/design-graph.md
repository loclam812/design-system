# Design graph: choosing from a long or remote list

Covers `Combobox`, `MultiSelect`, the clear action of `Select`, and `FilterSelect` inside the narrow-screen sheet.
Review findings GAPC-3 and GAPS-11 (no server search, no disabled option), FORM-6 (in the narrow-screen sheet a
filter with eight or more options cannot go back to "All") and FORM-9 (a picked value outside `options` has no
row).

## 1. Job

People pick one record, or several, from a list too long to load whole (customers, products, places), take a pick
back when the field is optional, and sometimes enter a value the list does not have. Places:

- `apps/showcase/src/examples/booking-form/booking-form-example.tsx`: the person is picked from thousands of
  records, searched on a server (assumed: it is a local `Combobox` today).
- `apps/showcase/src/layouts/form-page.tsx`: the New product form gains an optional Supplier, searched on a
  server, with "Use "…"" for a supplier that is not listed yet (assumed).
- `apps/showcase/src/examples/appointments/appointments-example.tsx`: a filter with eight or more options, which
  in the narrow-screen sheet goes back to "All" (assumed: the example has such a filter or gains one).

## 2. Existing pieces

- `Combobox`: fits partly. It filters a local list with cmdk, shows a value only when it is in `options`, cannot
  disable an option, cannot be cleared, and its `loading` only blocks the trigger while the options load. Its
  empty text is in a `role="status"`.
- `MultiSelect`: fits partly. Local only. With `creatable` an "Add "…"" row shows first in the list whenever
  nothing matches exactly. A picked value that is not in `options` is a chip with no row (FORM-9). The rows that
  `max` disables are skipped by the arrow keys; the reason is in the footer.
- `Select`: fits partly. No clear action. Its rule already says an unavailable option stays listed, disabled, with
  the reason.
- `FilterSelect`: its popup already goes back to "All" (an × on the trigger, and picking the chosen row again).
  In the narrow-screen sheet, from eight options, it is a `Combobox` with no way back (FORM-6).
- `CommandPalette`: has most of the states records from a server need: a `remote` group it does not filter,
  `CommandLoading` and `CommandError` with Retry, each in a `role="status"`. It reports every keystroke and leaves
  the pause to the product. It shows its "No results" text above the failed row (finding OVL-8), which this piece
  must not copy. It is a modal for the whole app, not a field.
- `SearchField`: the look and the name of a clear button ("Clear search") inside a field.
- `Input` with a native `datalist`: the browser draws the list, differently in each one, and it cannot show a
  loading or a failed state.

Combobox fits partly, so the first hard cell is "a new piece or Combobox with a remote mode".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Source of options | a short local list, a long local list, a server | 12 countries; 40,000 customers |
| Query | empty, one character, typical, no match | "", "a", "weber", "zzz" |
| Request | none yet, waiting for a pause, running, came back, came back empty, failed | the network drops while "web" is searched |
| Value | none, in the list on screen, picked earlier and not on screen, free text, cleared | a customer picked last week |
| Option | plain, with a second line, disabled with a reason | "Room 3 · booked until 14:00" |
| Field | required (no clear), optional (clear), disabled, read-only, invalid, loading its options | an optional Supplier |
| Count | 0, 1, typical (5 to 50 rows shown), more than is shown | 50 of 3,200 matches |
| Content | short label, long label (truncates in the field, wraps in the list), German length | "Rechtsschutzversicherungsgesellschaft" |
| Container width | wide, a 160px field, a sheet below 480px, 320px | a filter in the narrow-screen sheet |
| Mode and theme | light, dark, forced colors, right-to-left, reduced motion | a Windows contrast theme |
| Input method | pointer, keyboard only, screen reader, touch with an on-screen keyboard | VoiceOver on a phone |

## 4. States and transitions

A local list keeps today's behaviour; the rows below are for a server list. "Rows" means results or the rows
for an empty query.

| from | event | to |
| --- | --- | --- |
| closed | Enter, Space, ↓ or a press on the field | open, focus in the search, the rows for an empty query |
| open, any rows | a character is typed or deleted | stale: the rows on screen turn grey and cannot be picked |
| stale | 300ms without typing | request running |
| stale | more typing | stale (the timer starts again) |
| stale | the search is emptied | open, the rows for an empty query (no request) |
| request running | results arrive | results, the first row highlighted, the count announced |
| request running | 300ms pass | searching: "Searching…" replaces the grey rows |
| request running, searching | nothing matches | no results |
| request running, searching | the request fails | failed (the "No results" text is not shown) |
| request running, searching | more typing | stale (the old answer is ignored when it arrives) |
| stale, request running, searching | Enter | the same state (nothing is picked) |
| failed | Retry | request running |
| rows, one value | Enter or a press on an option | closed, the option is the value, focus on the field |
| rows, MultiSelect | Enter or a press on an option | open as today: the option is checked, the search empties, the rows for an empty query |
| rows | Enter or a press on a disabled option | the same rows (nothing happens, the reason is on the row) |
| results, no results, one value | Enter on "Use "…"" (free text allowed) | closed, the text is the value, focus on the field |
| open, any | Escape or a press outside | closed, the value unchanged |
| closed, one value, optional | press ✕, or Delete or Backspace on the field | closed, no value, focus on the field |
| closed, MultiSelect | Backspace on the field | closed, the last chip removed, as today |
| closed, loading its options | Enter | closed (it does not open until they arrive) |

## 5. Distinct states

### Closed with a value, optional

```text
Supplier
┌─────────────────────────────────┐
│ Nordwind GmbH              ✕  ⌄ │
└─────────────────────────────────┘
  ✕ = Button ghost "Clear Supplier"
```

### Open, nothing typed, the product passed rows

```text
┌─────────────────────────────────┐
│ [ Search suppliers            ] │
│ RECENT                          │
│   Nordwind GmbH               ✓ │
│   Hafen Logistik                │
└─────────────────────────────────┘
```

### Open, nothing typed, no rows

```text
┌─────────────────────────────────┐
│ [ Search suppliers            ] │
│   Type to search                │
└─────────────────────────────────┘
  muted words in role="status"
```

### Stale: typing, or a request under 300ms

```text
┌─────────────────────────────────┐
│ [ web                         ] │
│   Nordwind GmbH        (grey)   │
│   Hafen Logistik       (grey)   │
└─────────────────────────────────┘
  no row is highlighted; Enter
  picks nothing
```

### Searching: the request runs longer than 300ms

```text
┌─────────────────────────────────┐
│ [ web                         ] │
│   ◌ Searching…                  │
└─────────────────────────────────┘
  Spinner + words in role="status"
```

### Results, with a second line and a disabled option

```text
┌─────────────────────────────────┐
│ [ web                         ] │
│   Weber & Söhne                 │
│   Hamburg · 12 orders           │
│   Webstuhl AG                   │
│   Blocked: unpaid invoices      │
│   (grey, cannot be picked)      │
│   + Use "web"                   │
└─────────────────────────────────┘
  "Use" only where free text is
  allowed
```

### No results, free text allowed

```text
┌─────────────────────────────────┐
│ [ Webers Garten               ] │
│   No results                    │
│   + Use "Webers Garten"         │
└─────────────────────────────────┘
```

### Failed

```text
┌─────────────────────────────────┐
│ [ web                         ] │
│   Could not search.   [ Retry ] │
└─────────────────────────────────┘
  Button outline small, as in the
  palette; Tab from the search
  reaches it
```

### MultiSelect, a server list, picks that are not in the results

```text
┌─────────────────────────────────┐
│ [ web                         ] │
│ SELECTED                        │
│ ☑ Nordwind GmbH                 │
│ RESULTS                         │
│ ☐ Weber & Söhne                 │
└─────────────────────────────────┘
```

Every other combination:

- A long local list: same as today's Combobox, because the list is on the page and cmdk filters it.
- No results, free text not allowed: same as "no results" without the "Use" row.
- A value picked earlier that is not in the results on screen: same as "closed with a value", because the product
  gives the label of each value (decision 5).
- Required field: same as closed with a value, without the ✕.
- Disabled, read-only, invalid, loading its options: same as today, because only the field's edge and icon
  change; a disabled or read-only field has no ✕.
- Forced colors, dark: same rows as today's rules; the ✕ takes the text colour, a stale row and a disabled row
  are in the disabled colour.
- Right-to-left: the ✕ and the chevron are at the left end.
- 320px and a 160px field: same as today; the popup is as wide as the field and never under 224px.
- `FilterSelect` in the narrow-screen sheet, eight or more options: same as closed with a value, where ✕ means
  "All" (FORM-6). Its popup on wide screens: same as today.
- Stale with no rows on screen ("Type to search", "No results", the failed row): same as the state before with
  its words in grey, because there is nothing to pick.
- A long label: same as today's rows (finding GAPS-6 is about their fixed height and is not part of this).

## 6. Hard cells

### 6.1 A new piece, or Combobox with a remote mode

Hard because the remote states are many, and a second piece doubles every rule.

- a. `Combobox` and `MultiSelect` gain a remote mode: the product is told the query and passes the rows back.
  One piece, one set of forced-colors rules. Cost: more states inside two components.
- b. A new piece for picking a record. A clear name for the job. Cost: two pieces that look alike and drift
  apart.
- c. The product composes `Popover`, `Command` parts and its own states. Cost: every product writes the stale,
  loading, empty and failed states again.

Recommendation: a. The field looks and behaves the same; only where the rows come from differs.

### 6.2 Where the clear action is

Hard because the field is a button, and a button cannot hold another button.

- a. A ✕ at the end of the field, before the chevron, as a sibling button over the field's end. It shows only when
  the field is optional and has a value. It is a real button with a name ("Clear Supplier"), so a pointer and a
  screen reader on a touch device reach it, and it is not a tab stop: on a keyboard, Delete or Backspace on the
  focused field clears, as Backspace removes a chip in `MultiSelect`. Focus stays on, or returns to, the field.
  Carbon and Atlassian put an x in the field; Atlassian keeps it out of the tab order with Delete to clear (read
  2026-12-29). Cost: a 24px target inside a 36px field, and a keyboard user has to know the key.

```text
│ Nordwind GmbH              ✕  ⌄ │
```

- b. A first row in the list, "None", that clears. No nested control; every input method reaches it. Cost: the
  action is hidden until the list opens, and it takes a row and a word in every list.

```text
│   None                          │
│   Nordwind GmbH               ✓ │
```

- c. The ✕ as its own tab stop after the field. Cost: a form of ten optional selects has twenty tab stops.

Recommendation: a, on `Select`, `Combobox` and `FilterSelect` in the sheet. `MultiSelect` already removes chips
one by one. The typed date field is a text input and is cleared by deleting its text. The fields that stay a
button with a value (`DateRangePicker`, `TimePicker`, the calendar-only date field) share the trigger and can
take the same ✕ later; they are deferred below.

### 6.3 When a server search starts

Hard because fewer requests and shorter waits pull in opposite directions, and no reference documents a number
(debounce and minimum characters were not found in Carbon, Atlassian, React Spectrum or Fluent on 2026-12-29).

- a. The library tells the product the query after a 300ms pause in typing, from the first character. Before any
  typing the list shows the rows the product passes for an empty query, or "Type to search".
- b. As a, and the product can set a minimum number of characters; below it the list says "Type 2 more
  characters". Cost: a third message, and two-letter codes cannot be searched where the minimum is 3.
- c. The library reports every keystroke, as `CommandPalette` does, and each product writes its own pause. Cost:
  products forget, and every key becomes a request.

Recommendation: a. A product with an expensive search can still ignore a short query and pass no rows.

### 6.4 What the list shows between a keystroke and the answer

Hard because the rows on screen belong to the old query from the first changed character on.

- a. The old rows stay as they are until the new ones arrive. No flicker. Cost: Enter picks a row that no longer
  matches what was typed.
- b. "Searching…" replaces the list at the first keystroke. Cost: it flashes on every key on a fast network.
- c. The old rows turn grey and cannot be picked from the first changed keystroke; when the request has run for
  300ms, "Searching…" replaces them. Cost: one timer, and Enter does nothing for a moment.

Recommendation: c. The library already waits 300ms before a loading look (`MediaThumbnail`, `VideoPlayer`).

### 6.5 The label of a value that is not on screen

Hard because a record picked last week is not in today's results, and the field must not show an id.

- a. In remote mode the product gives the label together with each value, in `MultiSelect` too. Always right.
  Cost: the product keeps the label, which it has, since it loaded the record.
- b. The library remembers the labels of what was picked in this visit. Cost: it still fails for a value that came
  with the page, so the product needs a. as well.
- c. The field shows the raw value when it has no label. Cost: people see "c_81f3".

Recommendation: a.

### 6.6 A value that is not in the list

Hard because three contracts exist in products: the text is the value, the text creates an option, or the text is
a draft that goes away on blur. Carbon, Atlassian, React Spectrum and Fluent all make free text a deliberate
choice of the product (read 2026-12-29).

- a. A "Use "…"" row whenever free text is allowed and nothing matches exactly, also beside partial matches. It is
  the last row, so Enter after typing still picks the best match and free text takes one deliberate step. Cost:
  `MultiSelect` shows its "Add "…"" row first; the two differ, because a tag field is mostly new text and a record
  field mostly a match.
- b. A text field with suggestions under it: what is typed is the value, a suggestion only completes it (a street,
  a city). Cost: a different anatomy (the field is an input, not a button), so it is a second piece.
- c. No free text: on blur the field shows the chosen item again, as React Spectrum does by default.

Recommendation: a for `Combobox` in this release. b is a real need of its own and gets its own graph later.

### 6.7 A disabled option and its reason

Hard because a reason in a tooltip is lost on touch, and a disabled row that keys skip is never read out.

- a. The reason is the second line of the row, always visible. Arrow keys still stop on the row, it is
  `aria-disabled`, and Enter does nothing, so a screen reader reads the reason. Cost: cmdk skips every row it
  knows as disabled, so the piece must block the pick itself and draw the grey look itself; `Select` (Radix) and
  the rows `MultiSelect` disables at its maximum keep skipping, so the library has both behaviours.
- b. The reason is the second line; arrow keys skip the row, as cmdk, `Select` and `TimePicker` do. Cost: when the
  only match is disabled, keyboard and screen-reader users land on nothing and never hear the reason.
- c. A tooltip on the row. Cost: nothing on touch, and a second popup over a popup.

Recommendation: a in `Combobox` and `MultiSelect`, for options the product disables with a reason.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-29: every recommendation and assumption below, as written.

1. Combobox and MultiSelect gain a remote mode instead of a new piece. Recommended: 6.1a.
2. Clear is a ✕ in the field with a name, not a tab stop, plus Delete or Backspace on the field; only when the
   field is optional; focus stays on the field. Recommended: 6.2a.
3. The query reaches the product after a 300ms pause, from the first character, with the product's own rows or
   "Type to search" before typing. Recommended: 6.3a.
4. Old rows are grey and cannot be picked from the first changed keystroke; "Searching…" after the request has run
   300ms. Recommended: 6.4c.
5. In remote mode the product gives the label of each value. Recommended: 6.5a.
6. Free text is a "Use "…"" row, last in the list, in Combobox; a text field with suggestions is a later piece.
   Recommended: 6.6a.
7. An option the product disables shows its reason as a second line and can be reached with the arrow keys.
   Recommended: 6.7a.
8. A cleared field has the same empty value as one never filled, and a form receives an empty string; `Select`
   shows its placeholder again. Assumed.
9. An option may have one muted second line (a place, a count). Assumed.
10. A failed search shows "Could not search." and Retry in the list, without the "No results" text; focus stays in
    the search. Assumed.
11. When rows arrive, the count is announced politely ("12 results") and the first row is highlighted. Assumed.
12. Demos: the person picker of the booking form, a Supplier field on the form page, and a filter with eight or
    more options in the appointments example. Assumed.

Deferred, by name: "load more" (people narrow the search instead); "select all" in MultiSelect; custom rows (a
badge, the match in bold, a shorter text in the closed field); the text field with suggestions of 6.6b; the ✕ on
`DateRangePicker`, `TimePicker` and the calendar-only date field.
