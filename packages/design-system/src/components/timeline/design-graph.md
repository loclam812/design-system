# Design graph: timeline (activity log)

## 1. Job

People looking at one record (an order, a customer, a ticket, a patient) see what happened to it, who did it and
when, newest first, so they can answer "what changed and why" without asking someone. Places:

- `apps/showcase/src/layouts/detail-page.tsx`: the customer detail page gains an "Activity" tab (orders placed,
  plan changed, a note from support) (assumed).
- `apps/showcase/src/layouts/split-page.tsx`: the support inbox's open ticket shows its history (opened, assigned,
  status changes, internal notes) under the message (assumed).
- The clinic demo's patient record: the Visits tab becomes a timeline of visits, results and notes (assumed).

## 2. Existing pieces

- `Table` (When / Who / What columns): fits partly for an audit log people sort and filter; notes and status
  changes read poorly in cells and it needs 560px.
- `Card` list: one Card per event is heavy and loses the sense of sequence.
- `DescriptionList`: wrong; it pairs a label with one value, not a sequence.
- `Stepper`: wrong; it shows ordered steps ahead, not history behind.
- `Avatar`, `Badge`: fit as parts (who did it, a status the event set).

Table fits partly, so the first hard cell is "a new piece or a Table".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Event kind | a change (field from → to), a status set, a note with a body, a system event with no person | "Plan changed from Starter to Business" |
| Count | 0, 1, about 10, hundreds | a two-year-old customer |
| Time | today, yesterday, this week, older, the same minute | three events at 09:41 |
| Content | short line, long note, German length, a link to another record | "Rechnung RE-2024-0193 erneut gesendet" |
| Actor | a person (name, avatar), the system, a customer | "System", "Ana Weber (customer)" |
| Container width | wide, below 480px, 320px | the split view's detail pane |
| Data | loading, error, empty, more to load | "Show older" |
| Input method | pointer, keyboard, screen reader | dates read as dates |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | events arrive | the latest page of events, grouped by day, newest first |
| loading | the request fails | an inline error with Retry in place of the list |
| loaded | nothing has happened yet | EmptyState "No activity yet" |
| loaded, more exist | Show older | older events load below; the button shows loading, then moves down or disappears; focus moves to the first older event, unless it has left the timeline |
| loaded | Show older fails | the loaded events stay; the button turns into an inline error with Retry |
| a long note | Show more | the note expands in place; Show less collapses it |
| loaded | a new event happens (the person saves a change) | it appears at the top under Today |

## 5. Distinct states

### loaded, wide

```
Today
●  Lena Hahn changed the plan           14:05
│  Starter → Business                         change
│
◆  Status set to [Paid]                 09:41  Badge
│
Yesterday
✎  Jonas Keller added a note            16:20  note
│  ┌──────────────────────────────────┐
│  │ Customer asked for an invoice    │
│  │ with their VAT number…  Show more│
│  └──────────────────────────────────┘
○  Order ORD-1031 placed (System)       11:02  system
[Show older]                                   Button
```

### loading

```
Skeleton ×3 rows, role=status "Loading activity"
```

### empty

```
EmptyState: No activity yet
Changes, notes and status updates appear here.
```

### error

```
⚠ Could not load the activity. [Retry]  inline, role=status
```

### below 480px

```
Today
● Lena Hahn changed the plan
│ Starter → Business
│ 14:05                     time under the line
```

Other combinations:
- hundreds of events: same as loaded; the first page shows, then Show older.
- events in the same minute: same as loaded, each its own row in the order they happened.
- dark mode, tenants: same as loaded; tokens only.

## 6. Hard cells

### 1. A new piece or a Table

Why hard: an activity log can be a Table, and a new piece costs a name.

- a. A `Timeline`: a list of events on a line, grouped by day, each with a marker, the actor and action, the time,
  and an optional detail (a change, a Badge, a note). Cost: one more component.
- b. A Table with When, Who and What. Cost: notes and changes cramped into cells; 560px minimum, too wide for the
  split view.

Recommendation: a. Keep Table for audit logs people sort and filter.

### 2. Order

Why hard: activity feeds read newest first; conversations read oldest first.

- a. Newest first, always. A conversation with replies (comments) is a different piece, later.
- b. Oldest first. Cost: the latest change, the usual question, sits at the bottom.
- c. A prop for either. Cost: two layouts to keep right.

Recommendation: a.

### 3. How time shows

Why hard: "2 h ago" goes stale and is hard to translate; full timestamps are noisy.

- a. Day headings (Today, Yesterday, then the date) and the time of day on each event, with a machine-readable
  `<time>`.
- b. Relative time on each event ("2 h ago"). Cost: stale on an open page, translation.
- c. The full date and time on each event. Cost: noise; days are hard to scan.

Recommendation: a.

### 4. Long histories

Why hard: hundreds of events must not load at once, and pagination breaks the sense of a sequence.

- a. The latest page (about 20) and a Show older button that appends the next page; the product fetches.
- b. Pagination. Cost: page 3 of a history makes no sense to people.
- c. Everything. Cost: slow and long.

Recommendation: a.

### 5. Long notes

Why hard: a long note pushes every other event out of view.

- a. A note shows three lines, then Show more expands it in place.
- b. The full note. Cost: one note can fill the screen.

Recommendation: a.

### 6. How events look

Why hard: markers, avatars, badges and notes compete in a narrow column.

- a. A thin line with a small marker per event (an icon by kind); the actor's name in bold inside the sentence; a
  status as a Badge; a change as "from → to"; a note as a muted block. No avatar per row.
- b. An Avatar per row instead of a marker. Cost: wide, and system events have no face.

Recommendation: a. An Avatar can still sit inside a note when a product needs it.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A new `Timeline`; Table stays for audit logs people sort and filter. Recommended: 1a.
2. Newest first, always; conversations with replies are a later, separate piece. Recommended: 2a.
3. Day headings plus the time of day per event, in a `<time>` element; no "2 h ago". Recommended: 3a.
4. About 20 events, then Show older appends the next page, fetched by the product. Recommended: 4a.
5. Notes show three lines, then Show more. Recommended: 5a.
6. A line with a small marker per event, the actor in the sentence, Badge for a status, "from → to" for a change,
   a muted block for a note; no avatar per row. Recommended: 6a.
7. Event kinds: change, status, note, system. Assumed.
8. Below 480px the time moves under the event. Assumed.
9. Demos: the customer detail's Activity tab, the support ticket's history in the split view, and the clinic
   patient's visits. Assumed.
