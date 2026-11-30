# Design graph: DetailLayout

## 1. Job

Staff who open one record (a patient, an order) read its identifiers and safety notes first, then move between its
parts and start the one main action. Places:

- `apps/showcase/src/layouts/detail-page.tsx`: the detail recipe that agents copy from `agents/detail-page.md`.
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: the patient record, with an Overview tab
  that splits into a main column (vitals, medication) and a side column (summary).
- An order or invoice detail in a product built on the library (assumed, not in the repo yet).

## 2. Existing pieces

- `Page` + `PageHeader` (breadcrumb, leading, meta, actions): fit fully for the header. Nothing to add there.
- `Alert`: fits for the safety note. What is missing is the place: the recipe rule "Alert above the tabs, never
  inside one" is prose only; the markup order is free.
- `Tabs` + `Card`: fit for the parts of the record.
- The main and side columns: no piece. The example writes the grid by hand
  (`grid items-start gap-6 @3xl:grid-cols-5`, `@3xl:col-span-3`, `@3xl:col-span-2`). Every product copies it.
- `ListLayout` / `FormLayout`: the pattern to follow, a frame with named slots, but for other intents.

`Page` + `PageHeader` fit partly (they fit the header, not the order or the columns), so the first hard cell is
"new piece or reuse Page".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | short name, long name (wraps), long German tab labels | "Behandlungsverlauf" |
| Count | 0 alerts, 1, 2 (allergy and overdue invoice); 1 tab, typical 3, 6 tabs | an order with no tabs |
| Container width | wide, below 768px (side column stacks), below 480px, 320px | the record on a tablet |
| Data | loading, loaded, not found, forbidden, error | a patient ID that does not exist |
| Interaction | rest, focus-visible on tabs, keyboard arrows between tabs | Tab to the tab list, then arrows |
| Mode and theme | light, dark, `clinic` brand | warning Alert colours |
| Input method | pointer, keyboard, screen reader | the Alert is read before the tabs |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | record arrives | loaded |
| loading | 404 | not found (StatePage) |
| loading | 403 | forbidden (StatePage) |
| loading | request fails | error (StatePage with a reference code and Retry) |
| error | Retry | loading |
| loaded | choose another tab | loaded, other tab |
| loaded | primary action | the action's own flow (dialog or form page), back to loaded |
| any | breadcrumb | the list page |

## 5. Distinct states

### loaded, wide, with an alert

```
Patients / Ana Weber                      Breadcrumb
(AW) Ana Weber           [⋯] [Book appt]  PageHeader
     P-4471 · TK 1048822 [Active]        PageHeaderMeta
┌ ⚠ Allergies: Penicillin, latex ──────┐ Alert
└──────────────────────────────────────┘
 Overview  Visits  Documents              Tabs
┌ main (3/5) ───────────┐┌ side (2/5) ─┐
│ Card Latest vitals    ││ Card Summary│
│ Card Medication       ││             │
└───────────────────────┘└─────────────┘
```

### loaded, below 768px

```
(AW) Ana Weber
     P-4471 · [Active]
[⋯] [Book appointment ............]
┌ ⚠ Allergies ─────────────────┐
 Overview  Visits  Docu…  →       Tabs scroll
 Card Latest vitals
 Card Medication
 Card Summary                     side last
```

### loading

```
Skeleton title line
Skeleton meta line
Skeleton tab list
Skeleton card ×2
```

### not found / forbidden / error

```
StatePage inside the page area
"Patient not found"   [Back to patients]
(AppShell navigation stays around it)
```

Other combinations:
- no alert: same as loaded, wide because the Alert slot renders nothing and the tabs move up.
- two alerts: same as loaded, wide because alerts stack 16px apart in the same slot.
- one part only (no tabs): same as loaded, wide because the children are the content without a Tabs.
- tabs without a side column: same as loaded, wide because the split is only inside a tab that needs it.
- 320px: same as below 768px; the header actions already stretch below 480px (PageHeader rule).
- dark mode, `clinic`: same as loaded because all colours are tokens.

## 6. Hard cells

### 1. New DetailLayout or reuse Page

Why hard: `Page` + `PageHeader` already render the header; a frame adds an API to learn.

- a. No layout, only a stricter recipe. Cost: the Alert order stays prose that an agent can get wrong.
- b. `DetailLayout` with slots for the header and the alerts, children for the tabs. The Alert is above the tabs
  because the slot is. Cost: one more component, but the same shape as `ListLayout` and `FormLayout`.

Recommendation: b. A slot makes the right order the only order, which is the point of the library.

### 2. The main and side columns

Why hard: the split lives inside one tab, not around the whole page, so it cannot be a slot of the frame.

- a. A separate piece for a tab body: main column and a side column (`aside`), 3/5 and 2/5 at 768px and above,
  stacked below. Cost: one more export.
- b. An `aside` slot on `DetailLayout` for the whole page. Cost: the patient example needs the split in one tab
  only; a page-level side column would sit beside every tab.
- c. Keep the hand-written grid, document the classes. Cost: every product copies four classes.

Recommendation: a. It replaces the copied grid where it is used.

### 3. Order when the columns stack

Why hard: the side column holds the summary, which some people want first on a phone.

- a. Main first, side after (today's order). The identifiers are already in the header meta.
- b. Side first. Cost: vitals and medication move below the fold on a phone.

Recommendation: a. The header already answers "who is this"; the main column answers "what now".

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. A `DetailLayout` frame with a header slot and an alerts slot, the tabs as children. Recommended: 1b.
2. A separate main-and-side piece for a tab body, split 3/5 and 2/5 from 768px, stacked below. Recommended: 2a.
3. Stacked order: main first, side after. Recommended: 3a.
4. Loading shows Skeletons in the shape of the header and two cards; not found, forbidden and error use StatePage
   inside the page area. Assumed.
5. Two alerts at most; they stack 16px apart. Assumed.
6. The breadcrumb is required, because a detail page is always below a list. Assumed.
