# Design graph: tag and tag group

## 1. Job

People see the short, user-defined labels on a record (categories, segments, skills) at a glance, remove one they
no longer want, and, where a page offers it, pick tags to narrow what they see. Places:

- `apps/showcase/src/layouts/detail-page.tsx`: the customer's header shows read-only tags ("Wholesale", "Newsletter"),
  and a Tags card lets people remove them (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: the patient's care tags ("Prefers
  mornings", "Interpreter: Polish") on the Overview (assumed).
- `apps/showcase/src/examples/team/team-example.tsx`: pick skills to filter the team (selectable tags) (assumed).

Requested by issue #15; states from its attached `motion-states.md` (Tag / TagGroup).

## 2. Existing pieces

- `Badge`: fits partly. It is a compact label, but its colour carries status meaning ("the same status has the same
  colour in every product"), it has no remove, no selection and no focus.
- `MultiSelect` chips: fit partly. They are removable chips, but only inside a field, with a × outside assistive tech (unpicking in the list is the other path).
- `ToggleGroup`: fits partly for picking several short options, but it is a bar of buttons for 2-7 fixed options,
  not a wrapping set of labels.
- `FilterBar`: wrong for this; it filters a list page by fields, not by free labels.

Badge and ToggleGroup fit partly, so the first hard cell is "a new piece or Badge with options".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Mode | read-only, removable, selectable (single or several) | customer tags, filter by skill |
| Count | 0, 1, a few, 30 | a heavily tagged record |
| Content | short, long (over 200px), German length | "Ansprechpartner Buchhaltung" |
| Interaction | rest, hover, focus-visible, pressed, selected, disabled | |
| Change | a tag removed, a tag added | removing "Newsletter" |
| Container width | wide, below 480px, 320px | the split view's pane |
| Data | loading (skeleton), empty | a new customer |
| Input method | pointer, keyboard, screen reader, touch | removing without a mouse or a Delete key |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| group, no focus | Tab | focus on the first tag (or the selected one); the group is one Tab stop |
| a tag focused | ← → (and Home, End) | focus moves to the previous or next tag |
| removable tag focused | Delete or Backspace, or its × button | the tag fades out (exit token) and is removed; if focus was in the group, it moves to the next tag, else the previous, else the group's empty state |
| selectable tag | click, Space or Enter | it toggles selected (single mode: the others clear) |
| any tag | pointer over / press | hover and pressed fills |
| disabled tag or group | any | no change; skipped by the arrow keys |
| many tags with maxRows | Show all (n) | every tag shows; the button becomes Show less |
| loading | tags arrive | skeleton tags give way to the tags |
| group | the last tag is removed | the empty text ("No tags") shows |
| a long label | focus or hover | a Tooltip shows the full label |

## 5. Distinct states

### read-only

```
[Wholesale] [Newsletter] [Net 30]      Tag, neutral surface
```

### removable

```
[Wholesale ×] [Newsletter ×]           × is a button in the tag ("Remove <label>", not a Tab stop, 24px hit area), Delete removes
```

### selectable, two selected

```
[✓ React] [✓ Design] [Writing] [Data]  selected: primary soft, check
```

### focus-visible

```
[Wholesale ×] ⟦Newsletter ×⟧ [Net 30]   focus ring on the tag
```

### many tags, collapsed (maxRows 1)

```
[Wholesale] [Newsletter] [Net 30] [EU]  Show all (9)
```

### long label

```
[Ansprechpartner Buchhalt…]            max 200px, Tooltip on focus/hover
```

### empty

```
No tags                                muted text
```

### loading

```
[▭▭▭] [▭▭▭▭▭] [▭▭]                      Skeleton tags
```

### below 480px

```
Same as each state; the tags wrap, each keeps a 24px hit area.
```

Other combinations:
- selectable and removable: an option may not contain a button, so the × is for pointers and hidden from assistive
  tech; Delete or Backspace removes. Touch screen readers, switch access and voice control cannot remove here; a
  product offering both gives them another way.
- disabled: same as read-only, faded, no hover; skipped by the arrow keys.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or Badge with options

Why hard: a tag and a badge look alike, and a new piece costs a name.

- a. A `Tag` in a `TagGroup` for user-defined labels, neutral by default; Badge stays the status label. Cost: two
  similar-looking pieces; the rules must say which is which.
- b. Badge gains `onRemove` and selection. Cost: status colours mix with free labels; the "same status, same colour"
  rule breaks.

Recommendation: a.

### 2. One group with modes or separate pieces

Why hard: read-only, removable and selectable tags behave differently by keyboard.

- a. One `TagGroup` with `onRemove` (removable) and `selectionMode` none, single or multiple; `Tag` children.
- b. `Tag`, `RemovableTag` and `SelectableTag` used on their own. Cost: no shared keyboard model; three names.

Recommendation: a.

### 3. Keyboard model

Why hard: one Tab stop per tag and per × makes a row of 20 tags 40 Tab stops.

- a. The group is one Tab stop; arrow keys move between tags; Delete or Backspace removes the focused tag; focus then
  goes to the next tag, else the previous, else the empty text. The × is not a Tab stop; where it is not inside an
  option it is a named button, so people without a Delete key can reach it.
- b. Each tag and each × is a Tab stop. Cost: Tab marathons; no arrow keys.

Recommendation: a.

### 4. Selection: in this piece or left to ToggleGroup and FilterBar

Why hard: selectable tags overlap with ToggleGroup and FilterBar.

- a. `selectionMode` on TagGroup, for picking among many short labels inline (skills, topics), up to about 20.
  Rule: 2-7 fixed options in a toolbar stay a ToggleGroup; filtering a list page by fields stays a FilterBar.
- b. No selection: tags only show and remove. Cost: the selected state the issue lists is missing; products build it.

Recommendation: a.

### 5. Many tags

Why hard: 30 tags push the page down; "+N more" hides which ones.

- a. Wrap by default; `maxRows` collapses to that many rows with "Show all (n)", which expands in place.
- b. Always wrap. Cost: a long block on heavily tagged records.
- c. "+N more" like MultiSelect. Cost: the hidden tags cannot be reached without opening something.

Recommendation: a.

### 6. Remove motion

Why hard: a tag that vanishes at once makes the row jump without a cue.

- a. The removed tag fades and scales out with the exit tokens (100ms), then the row closes up; an added tag fades in
  (150ms). Instant under reduced motion.
- b. No motion. Cost: the jump the issue asks to soften.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `Tag` in a `TagGroup`; Badge stays for status. Recommended: 1a.
2. One TagGroup with `onRemove` and `selectionMode` (none, single, multiple). Recommended: 2a.
3. One Tab stop, arrow keys, Delete removes, focus to the next tag, else previous, else the empty text.
   Recommended: 3a.
4. Selection in TagGroup for many short labels; ToggleGroup and FilterBar keep their jobs. Recommended: 4a.
5. Wrap, with optional `maxRows` and "Show all (n)". Recommended: 5a.
6. Fade and scale out on remove (exit tokens), fade in on add. Recommended: 6a.
7. Tags are neutral; no per-tag colours, so they never read as status. Assumed.
8. Labels longer than 200px truncate and show a Tooltip with the full text on hover and focus. Assumed.
9. All words come in a `labels` prop (remove, show all, show less, empty), like StepperLabels. Assumed.
10. Loading shows skeleton tags; an empty group shows "No tags". Assumed.
11. MultiSelect keeps its own chips for now; moving it onto Tag is a later change. Assumed.
12. Demos: customer tags on the detail page (read-only and removable), care tags on the patient record, skills
    filter on the Team example. Assumed.
