# Design graph: dashboard page

## 1. Job

Practice staff who open the app in the morning see today's key figures, what needs their attention, and jump to the
list behind each figure. Places:

- A "Today" example in the clinic app (assumed, not in the repo yet): appointments today, waiting now, no-shows this
  week, lab results to review; today's schedule; a short task list. The sign-in example already ends on "You have 14
  appointments today. The first patient checks in at 08:30.", which is where this screen would start.
- A new `dashboard` recipe in `apps/showcase/src/layouts`, the seventh intent next to list, detail, form, settings,
  state and auth.

## 2. Existing pieces

- `DescriptionList layout="stacked"` with `unit`: fits partly. It already draws key figures (patient vitals) with a
  small label over a large value and collapses by container width. It has no change against a previous period and
  no link to the list behind a figure.
- `Card`, `Table`, `Badge`, `EmptyState`, `Skeleton`: fit for the widgets below the figures.
- `DetailColumns`: fits for "main and side" (schedule and tasks), but its name ties it to detail pages.
- `Page` + `PageHeader`: fit for the header; the order of figures, alerts and widgets is free.

`DescriptionList` fits partly, so the first hard cell is "new piece or extend DescriptionList".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 2, 4, 6 figures; 1-4 widgets | four figures in a row |
| Content | short value, long value (€ 12,480.50), long German label | "Nichterscheinen" |
| Change | none, up and good, up and bad, down and good, down and bad, no previous value | no-shows +3 is bad |
| Container width | wide, below 768px, below 480px, 320px | the dashboard on a phone |
| Data | loading, loaded, empty (nothing today), one widget failed, all failed | lab service down |
| Interaction | rest, hover and focus-visible on a figure's link | "Waiting now 3" opens the queue |
| Mode and theme | light, dark, `clinic` | good and bad colours |
| Input method | pointer, keyboard, screen reader | "No-shows this week, 5, up 3 from last week" |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | data arrives | loaded |
| loading | one widget fails | partial: that card shows an inline error with Retry |
| loading | every request fails | error (StatePage) |
| partial | Retry in the card | that card loading, then loaded or still failed |
| loaded | a figure's link | the list page behind it, filtered |
| loaded | nothing scheduled today | empty widgets with one EmptyState each |

## 5. Distinct states

### loaded, wide

```
Today · Mon, Dec 1                    PageHeader
┌ Appointments ┬ Waiting ┬ No-shows ┬ Lab ──┐
│ 14           │ 3 →     │ 5 ▲3     │ 7 →   │ figures
│              │ queue   │ (bad)    │ review│
└──────────────┴─────────┴──────────┴───────┘
┌ Schedule ─────────────────────────────────┐
│ Table: 08:30 Ana Weber          full row  │
└───────────────────────────────────────────┘
┌ Lab results to review ────────────────────┐
│ list                                      │
└───────────────────────────────────────────┘
```

### below 768px

```
┌ Appointments ┬ Waiting ┐
│ 14           │ 3       │   figures 2 per row
├ No-shows ────┼ Lab ────┤
│ 5 ▲3         │ 7       │
└──────────────┴─────────┘
 Schedule card
 Lab results card
```

### loading

```
Skeleton ×4 in the figure row
Skeleton card (table rows) · Skeleton card
```

### one widget failed

```
┌ Tasks ───────────────────────┐
│ Could not load lab results.  │  inline in the card
│ [Retry]                      │
└──────────────────────────────┘
(figures and schedule still shown)
```

### empty day

```
┌ Schedule ─────────────────────┐
│ EmptyState: No appointments   │
│ today  [Open the calendar]    │
└───────────────────────────────┘
```

Other combinations:
- no previous value: same as loaded, wide without the change line.
- 6 figures: same as loaded, wide; the row wraps to two lines of three, then two per row below 768px.
- all failed: StatePage, same as the detail graph's error state.
- 320px: same as below 768px; figures go one per row below 360px (DescriptionList rule).
- dark mode, `clinic`: same as loaded because good and bad use the success and danger tokens.

## 6. Hard cells

### 1. A new stat piece or extend DescriptionList

Why hard: big-number tiles are the piece agents improvise most (random arrows, green for every rise).

- a. Extend `DescriptionItem` (stacked) with a `change` line and an optional `href` on the value; the figure row is
  one Card with `DescriptionList columns={4}`. Cost: a few props on an existing piece.
- b. A new `StatCard` per figure (own Card, label, value, unit, change, link). Cost: one more component, a Card per
  number, and two ways to show a figure.

Recommendation: a. A figure is a labelled value, which DescriptionList already is (`dl`/`dt`/`dd` reads right to a
screen reader), and the vitals card already uses it.

### 2. Colour of a change

Why hard: "up" is good for appointments and bad for no-shows; colouring by sign lies half the time.

- a. Always neutral: an arrow and the number in `fg-muted`. Cost: the eye gets no signal.
- b. The product says whether the change is good or bad; good uses `success`, bad uses `danger`, and the arrow
  shows the direction. Never colour by sign alone. Cost: one more value per figure.

Recommendation: b, and the screen reader text says it in words ("up 3 from last week").

### 3. A dashboard frame

Why hard: `Page` already stacks header, figures and widgets; a frame adds an API.

- a. `DashboardLayout`: header, a figures slot, then the widgets as children. Same shape as the other frames.
- b. Recipe only on `Page`. Cost: the order is prose again.

Recommendation: a, for the same reason as DetailLayout: a slot makes the order the only order.

### 4. The name of the main-and-side columns

Why hard: the dashboard needs exactly `DetailColumns`, but the name says "detail"; it was added in the last step and
is not published yet.

- a. Rename it to `PageColumns` now (detail and dashboard both use it). Cost: touches the detail recipe and example.
- b. Keep `DetailColumns` and use it on the dashboard. Cost: a misleading name in every dashboard.
- c. A second piece with the same layout. Cost: two names for one thing.

Recommendation: a. Renaming before the first publish is free; after it, it is a breaking change.

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. Figures as `DescriptionItem` in a stacked DescriptionList, extended with a change line and a link.
   Recommended: 1a.
2. The product marks a change good or bad; good is `success`, bad is `danger`, never by sign alone; the screen
   reader hears it in words. Recommended: 2b.
3. A `DashboardLayout` frame: header, figures slot, widgets as children. Recommended: 3a.
4. Rename `DetailColumns` to `PageColumns` before it is published. Recommended: 4a.
5. No charts in this step; trends are text. Assumed.
6. A widget that fails shows an inline message with Retry inside its card; only a total failure shows a StatePage.
   Assumed.
7. Two to six figures; four per row when wide, two below 768px, one below 360px. Assumed.
8. A "Today" example joins the clinic app as its first nav item, and a `dashboard` recipe joins the layouts.
   Assumed.

Implementation ruling, 2026-11-30: a Table widget takes the full row, never a PageColumns column. A Table needs
560px, more than the main column has below about 1060px. Card widgets without a Table may still sit side by side in
PageColumns.
