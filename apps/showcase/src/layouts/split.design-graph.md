# Design graph: list and detail side by side (split view)

## 1. Job

Staff who work through many records one after another (lab results to review, referrals to triage) keep the queue in
view, open one record beside it, act on it and move to the next without losing their place. Places:

- A new "Lab results" example in the clinic app (assumed, not in the repo yet): results waiting for review on the
  left, the selected result's values and "Mark reviewed" on the right. The Today dashboard already links "Lab
  results to review" to such a list.
- A new `split` recipe in `apps/showcase/src/layouts`, the ninth intent.
- Not the patient list: people open one patient and stay there, so list page then detail page fits better.

## 2. Existing pieces

- `ListLayout` + `Table`: fit for the queue on its own page, not beside a detail. A Table needs 560px, more than a
  list pane has.
- `DetailLayout`: fits for the right side's content (header, alerts, sections), not for the frame.
- `PageColumns`: wrong. Its columns share one scroll and stack on narrow widths; a queue needs its own scroll.
- `Sheet`: fits partly. Its rule already covers "the details of one item from a list, the list stays visible", but
  it overlays the list, closes after each record and is built for an occasional look or edit, not a queue.
- `SideNav` items: close in look (a link per row, `aria-current`), but they belong to app navigation.

Sheet fits partly, so the first hard cell is "a new frame or reuse Sheet".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 0, 1, typical 20, more than 200 | an empty queue after review |
| Content | short title, long German name, a status badge, one meta line | "Nüchternblutzucker" |
| Container width | wide, below 1024px, below 768px (one pane), 320px | a tablet in portrait |
| Selection | none, one selected, the selected one leaves the list (reviewed or filtered out) | "Mark reviewed" |
| Data | list loading, list error, list empty, detail loading, detail error, detail not found | a stale link |
| Interaction | rest, hover, focus-visible, current row | keyboard through the queue |
| Input method | pointer, keyboard, screen reader, touch | "current" announced |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| no selection | choose a row | that record in the detail pane, row marked current, URL `/lab-results/:id` |
| selected | choose another row | that record; the list keeps its scroll and filter |
| selected | act and the record leaves the list ("Mark reviewed") | the next row is selected, a toast confirms, focus on its heading |
| selected, last row | act on it | no selection: EmptyState "All results reviewed" |
| any | filter so the selected row is hidden | detail stays until another row is chosen; a line says it is not in the current filter |
| below 768px, list | choose a row | detail full width with a "Back to results" link |
| below 768px, detail | Back | list, scroll and filter kept, the row marked current |
| detail loading | data arrives / fails | detail / error with Retry inside the detail pane |
| link to an unknown id | open | detail pane shows not found with "Back to results"; the list still works |

## 5. Distinct states

### selected, wide

```
┌ Results (12) ────┬ Fasting glucose ─────┐
│ [Search      ]   │ Ana Weber · Nov 28   │
│▌Ana Weber    ●   │ ⚠ Above range        │ Alert
│ Glucose · 08:10  │ Value  126 mg/dL     │ DescriptionList
│ Jonas Keller     │ Range  70–99         │
│ TSH · 08:40      │                      │
│ …                │ [Mark reviewed]      │ Button
└──────────────────┴──────────────────────┘
  list pane, own     detail pane, own
  scroll, links      scroll, DetailLayout
```

### nothing selected

```
┌ Results (12) ────┬──────────────────────┐
│ rows …           │ EmptyState           │
│                  │ Choose a result to   │
│                  │ review it.           │
└──────────────────┴──────────────────────┘
```

### queue empty

```
┌ Results (0) ─────┬──────────────────────┐
│ EmptyState       │                      │
│ All results      │   (pane hidden)      │
│ reviewed. ✓      │                      │
└──────────────────┴──────────────────────┘
```

### below 768px

```
┌ ← Back to results ─────────┐
│ Fasting glucose            │ detail full width
│ …                          │
└────────────────────────────┘
```

Other combinations:
- list loading or error: same as the list page states (Skeleton rows, inline error with Retry) inside the list pane.
- detail loading or error: same as the DetailLayout loading and error states, inside the detail pane only.
- selected row filtered out: same as selected, wide, with one muted line above the detail.
- 320px: same as below 768px.
- dark mode, tenants: same as selected, wide because the pieces use tokens.

## 6. Hard cells

### 1. A new frame or reuse Sheet

Why hard: Sheet already shows a record beside a list, and a frame is more API.

- a. A `SplitLayout` frame: a list pane (fixed width, own scroll) and a detail pane (own scroll), one pane below
  768px. Cost: a frame and a row piece.
- b. ListLayout with a Sheet per record. Cost: the Sheet covers part of the list, closes after each record, and the
  URL rarely names the record.
- c. PageColumns. Cost: one shared scroll; the queue scrolls away with the detail.

Recommendation: a. A queue needs both panes to stay put; Sheet keeps its job for an occasional look or edit.

### 2. What a list row is

Why hard: a Table does not fit a pane under 560px, and agents will either squeeze a Table in or hand-build rows.

- a. A new row piece: a link with title, one meta line and an optional Badge, marked `aria-current="page"` when
  open. Cost: one more component.
- b. A two-column Table. Cost: header and column widths in 320px; rows are not links, so no URL per record.
- c. SideNavItem reused. Cost: navigation styling and semantics mixed into page content.

Recommendation: a. Links give each record a URL and a natural keyboard path (Tab, Enter).

### 3. Narrow widths

Why hard: two panes do not fit a phone.

- a. Below 768px show one pane: the list, or the detail with a "Back to results" link. Cost: one more tap back.
- b. The detail as a Sheet over the list. Cost: two different behaviours to learn.

Recommendation: a, driven by the same URL.

### 4. Nothing selected on a wide screen

Why hard: an empty half screen looks unfinished, but auto-opening loads a record nobody asked for.

- a. An EmptyState in the detail pane ("Choose a result to review it").
- b. Open the first row. Cost: marks or loads a record the person did not choose; a screen reader hears a page
  they did not ask for.

Recommendation: a.

### 5. After acting on a record

Why hard: in a queue the next record is the point; on a normal list it would surprise.

- a. When the action removes the record from the list, open the next one and focus its heading, with a toast.
- b. Return to no selection. Cost: one more click per record in a long queue.

Recommendation: a, and only when the record leaves the list.

### 6. Editing in the detail pane

Why hard: switching rows with unsaved input would lose it.

- a. The detail pane reads and acts (buttons that act at once); editing opens a Dialog or the form page. Switching
  rows never loses input.
- b. Inline edit in the pane with a "Save changes?" dialog on switching. Cost: a prompt on every row change.

Recommendation: a.

### 7. Split vs list and detail in "Pick a layout"

- a. Split: "people work through many records one after another and act on each (a review queue, an inbox)".
  List page then detail page stays the default for finding one record.
- b. Mention it inside the list recipe. Cost: agents will not find it.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A `SplitLayout` frame with a list pane and a detail pane, each scrolling on its own. Recommended: 1a.
2. A new row piece: a link with title, meta line and optional Badge, `aria-current` when open. Recommended: 2a.
3. Below 768px one pane at a time, with "Back to …" in the detail, driven by the URL. Recommended: 3a.
4. Nothing selected shows an EmptyState in the detail pane; never auto-open. Recommended: 4a.
5. An action that removes the record opens the next one, focuses its heading and shows a toast. Recommended: 5a.
6. The detail pane reads and acts; editing opens a Dialog or the form page. Recommended: 6a.
7. A "Split view" row in "Pick a layout" for review queues and inboxes. Recommended: 7a.
8. The selected record is in the URL (`/lab-results/:id`). Assumed.
9. The list pane is about 320px wide on wide screens, the detail takes the rest. Assumed.
10. A "Lab results" example joins the clinic app (nav item and the Today link), with about 8 results. Assumed.
