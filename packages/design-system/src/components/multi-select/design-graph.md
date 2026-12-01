# Design graph: multi-select

## 1. Job

People filling a form pick several values from a known list, often a long one they search (assignees on a task,
regions on a shipping rule, tags on a product), see what they picked at a glance, and remove one without opening
anything. Places:

- `apps/showcase/src/layouts/form-page.tsx`: the new product form gains "Categories", several from a list of
  about 20 (assumed).
- `apps/showcase/src/examples/team`: the invite sheet gains "Teams", one person in several teams (assumed).
- The clinic demo's patient record: allergies edited from a known list of about 40 (assumed, not in the repo yet).

## 2. Existing pieces

- `Combobox`: fits partly. Search, groups and keyboard come from `cmdk` in a Popover, but it holds one value and
  closes on choice.
- `Checkbox` list: fits for up to about 7 independent options that are always visible; no search, takes room.
- `ToggleGroup`: fits for a few short options in a row (opening days); not for a long or searchable list.
- `Badge`: fits for showing a picked value; it has no remove button.
- `CommandPalette`: wrong. It navigates or runs, it does not hold form values.

Combobox fits partly, so the first hard cell is "a new piece or extend Combobox".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count picked | 0, 1, a few, many (more than fits on one line) | 12 regions |
| Count of options | under 8, about 20, hundreds (searched) | 200 countries |
| Content | short label, long label, German length | "Nordrhein-Westfalen" |
| Container width | wide, below 480px, 320px | the field in a phone form |
| Interaction | rest, open, focus-visible, disabled, read-only, at a maximum count | "pick up to 3" |
| Data | known list, list loading, free text allowed (tags) | new tag "summer-sale" |
| Validation | required and empty, over the maximum | "Choose at least one region." |
| Input method | pointer, keyboard, screen reader, touch | picked values announced |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| closed, none picked | click the field, or Enter / ↓ on it | open, focus in search, every option unchecked |
| open | type | options filtered; picked ones stay in the list, checked |
| open | Enter or click on an option | toggles it; the list stays open, the search clears |
| open | Esc, Tab, or a click outside | closes; the field shows the picked values |
| closed, some picked | the × on a picked value | removes it; focus moves to the next value or the field |
| closed, some picked | Backspace in the field | removes the last picked value |
| open, at the maximum | try to pick one more | the option is disabled with a line saying the maximum |
| open, nothing matches | — | "No results for …" (or "Add "…"" when free text is allowed) |
| any | submit while required and empty | the field shows its error (form validation rule) |

## 5. Distinct states

### closed, none picked

```
Regions *
┌──────────────────────────────────┐
│ Choose regions               ⌄   │ trigger, placeholder
└──────────────────────────────────┘
```

### closed, a few picked

```
┌──────────────────────────────────┐
│ [Bavaria ×] [Berlin ×] [Saxony ×]⌄│ removable chips
└──────────────────────────────────┘
```

### closed, many picked

```
┌──────────────────────────────────┐
│ [Bavaria ×] [Berlin ×] +10 more ⌄ │ count chip
└──────────────────────────────────┘
```

### open, searching

```
┌──────────────────────────────────┐
│ [Bavaria ×] [Berlin ×]       ⌃   │
├──────────────────────────────────┤
│ 🔍 sax                           │ cmdk input
│ ☑ Saxony                         │ Checkbox look
│ ☐ Saxony-Anhalt                  │
│ 2 selected · Clear               │ footer
└──────────────────────────────────┘
```

### at the maximum

```
│ ☐ Hesse          (max 3 reached) │ disabled options
```

### error

```
┌──────────────────────────────────┐ danger border
│ Choose regions               ⌄   │
└──────────────────────────────────┘
⚠ Choose at least one region.        FieldMessage
```

Other combinations:
- nothing matches: same as Combobox's empty line ("No results for …").
- disabled or read-only: same as closed with chips, chips have no ×.
- below 480px: same as closed; chips wrap to more lines before "+N more".
- dark mode, tenants: same as closed; tokens only.

## 6. Hard cells

### 1. A new piece or extend Combobox

Why hard: a `multiple` prop on Combobox is one prop; a new piece is one more name.

- a. A `MultiSelect` built from the same pieces (cmdk in a Popover, Badge-like chips, Checkbox-looking rows).
  Cost: one more component.
- b. Combobox gains `multiple`. Cost: the value type changes from string to string[], the trigger and keyboard
  differ, and every Combobox rule gains an "unless multiple".

Recommendation: a. Shared internals, separate contracts.

### 2. How picked values show

Why hard: chips are scannable but grow; a count is compact but hides what was picked.

- a. Removable chips in the field; past what fits in two lines, the rest collapse to "+N more".
- b. A count only ("3 selected"). Cost: people open the list to see what they picked.
- c. Chips below the field. Cost: two places for one field.

Recommendation: a.

### 3. Free text (tags)

Why hard: tags invent values; a multi-select from a list must not.

- a. Off by default; `creatable` turns on an "Add "…"" row at the top when nothing matches exactly.
- b. A separate TagInput piece. Cost: two near-identical components.
- c. No free text. Cost: product tags need another solution.

Recommendation: a.

### 4. When to use what

Why hard: agents reach for the fanciest piece.

- a. Up to about 7 options: a Checkbox list (or a ToggleGroup for short labels in a row). From 8, or when search
  helps: MultiSelect. One value: Select or Combobox.
- b. Leave it to the product. Cost: random choices.

Recommendation: a, as Rules lines on MultiSelect, Checkbox and Combobox.

### 5. The list while picking

Why hard: closing after each pick is the single-select habit, but makes picking five a chore.

- a. Stays open; the search clears after each pick; picked options stay in place, checked. A footer shows the
  count and Clear.
- b. Picked options jump to the top. Cost: the list moves under the pointer.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A new `MultiSelect`, sharing Combobox's internals; Combobox stays single. Recommended: 1a.
2. Picked values are removable chips in the field, "+N more" past two lines. Recommended: 2a.
3. Free text only with `creatable`, as an "Add "…"" row. Recommended: 3a.
4. Up to 7 options: Checkbox list; 8 or more or searchable: MultiSelect; one value: Select or Combobox.
   Recommended: 4a.
5. The list stays open while picking, the search clears, picked options stay in place; a footer with the count
   and Clear. Recommended: 5a.
6. An optional maximum disables the other options and says so. Assumed.
7. Backspace in an empty search removes the last chip. Assumed.
8. Demos: product categories (form recipe), teams in the Team invite sheet, and a creatable tags demo on the
   component page. Assumed.
