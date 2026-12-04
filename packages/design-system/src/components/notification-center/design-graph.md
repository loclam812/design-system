# Design graph: notification center

## 1. Job

People signed in to a product see that something needs them (a mention, an assignment, a status change, a
failed job), open a short list from the app bar, and jump to the record it is about, without losing their place.
Places:

- `apps/showcase/src/examples/_shared/clinic-shell.tsx`: a bell in the AppBar `actions` of every clinic screen,
  beside Help (assumed).
- `apps/showcase/src/demos/app-shell/`: the AppShell demo gains the bell in its app bar (assumed).
- The CommentThread and Timeline screens are where notifications point to (a reply on a ticket, a plan change on
  a customer) (assumed).

## 2. Existing pieces

- `DropdownMenu`: fits partly. It opens from a button and holds a list, but its items are actions, not rows with
  a sentence, a time and an unread state; arrow-key menu semantics are wrong for a list of links.
- `Popover`: fits as the floating surface; it has no list, count or states.
- `Badge`: fits partly for the unread count, but it is a status label, not a counter on an icon.
- `Timeline`: fits for the sentence-and-time rows and day headings, but it is a record's history, not a personal
  inbox with unread state.
- `Sheet`: fits for a full panel; heavy for a glance.
- `EmptyState`, `Skeleton`: fit for empty and loading.

DropdownMenu and Popover fit partly, so the first hard cell is "a new piece or a DropdownMenu".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Unread count | 0, 1, 9, 10 and more | "9+" |
| Count of items | 0, a few, about 20, hundreds | a busy support lead |
| Content | one line, two lines, German length, a name and a record | "Jonas Keller replied on ORD-1021" |
| Kind | a person did something, the system did something | "Export ready", "Payment failed" |
| Time | just now, today, yesterday, older | |
| State of an item | unread, read | |
| Data | loading, error, empty, more to load | "You're all caught up" |
| Arrival | while closed, while open | a new reply lands while reading |
| Container width | wide, below 480px | phone |
| Input method | pointer, keyboard only, screen reader, touch | |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| closed | click the bell, or Enter / Space on it | the panel opens; focus moves to the first item (or to Mark all as read when empty of unread) |
| open | Esc, click outside, or the bell again | the panel closes; focus returns to the bell |
| open | click an unread item, or Enter on it | the item is marked read; the panel closes; the product navigates to the record |
| open | Mark all as read | every item shows as read; the count disappears; focus stays on the panel's heading |
| open, loading | items arrive | the latest items, newest first, under day headings |
| open, loading | the request fails | an inline error with Retry inside the panel |
| open | nothing yet | EmptyState "You're all caught up" |
| open, more exist | Show older | older items load below; the button shows loading |
| closed | a new notification arrives | the count goes up; the bell's name says the new count; no toast from this piece |
| open | a new notification arrives | it appears at the top as unread; focus does not move |

## 5. Distinct states

### closed, with unread

```
[🔔³]     Button iconOnly + counter
          name: "Notifications, 3 unread"
```

### open, loaded

```
┌ Notifications        Mark all as read ┐ Popover 380px
│ Today                                 │
│ ● Jonas Keller replied on ORD-1021    │ unread: dot, bold
│   14:05                               │
│ ● Payment for INV-2041 failed         │
│   09:41                               │
│ Yesterday                             │
│   Export "November orders" is ready   │ read: regular
│   16:20                               │
│ [Show older]                          │ Button
└───────────────────────────────────────┘
```

### empty

```
┌ Notifications                         ┐
│ You're all caught up                  │ EmptyState
│ New mentions and updates appear here. │
└───────────────────────────────────────┘
```

### loading

```
Skeleton ×3 rows, role=status "Loading notifications"
```

### error

```
⚠ Could not load notifications. [Retry]  inline
```

### below 480px

```
The panel spans the screen width under the app bar; rows keep the same layout.
```

Other combinations:
- 10 or more unread: same as closed with unread, the counter shows "9+", the name says the exact number.
- hundreds of items: same as loaded; about 20 show, then Show older.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or a DropdownMenu

Why hard: a DropdownMenu already opens a list from a button, and a new piece costs a name.

- a. A `NotificationCenter`: a bell with a counter that opens a panel of notification rows (sentence, time,
  unread), day headings, Mark all as read, and the data states. Cost: one more component.
- b. A DropdownMenu with custom items. Cost: menu semantics for links, no unread state, no loading or empty
  states, every product draws the counter differently.

Recommendation: a.

### 2. The surface

Why hard: a glance wants something light; long lists want room.

- a. A Popover from the bell, about 380px wide and up to 480px tall, scrolling inside; full width below 480px.
- b. A Sheet from the right. Cost: heavy for a glance; covers the page.
- c. Its own page. Cost: people leave what they were doing.

Recommendation: a. A product may still link "See all" to its own page.

### 3. When something counts as read

Why hard: marking on open is simple but people lose track of what they have not handled.

- a. Opening the panel marks nothing; an item is read when people open it; Mark all as read clears the rest.
- b. Opening the panel marks everything read. Cost: an unhandled item looks handled.

Recommendation: a.

### 4. The counter

Why hard: an exact number grows wide; a dot says too little.

- a. The number up to 9, then "9+"; none at 0; the bell's accessible name carries the exact number
  ("Notifications, 12 unread").
- b. A dot only. Cost: no sense of how much is waiting.

Recommendation: a.

### 5. Order and grouping

Why hard: a personal inbox and a record's history look alike but serve different questions.

- a. Newest first under day headings (Today, Yesterday, the date), times of day like Timeline.
- b. Unread first, then read. Cost: the order jumps when items are read.

Recommendation: a.

### 6. Filters inside the panel

Why hard: "Unread only" helps busy people but adds a control to a small panel.

- a. No filter in this version: unread items stand out by a dot and weight; Mark all as read empties them.
- b. An All | Unread SegmentedControl at the top. Cost: one more row and state in a 380px panel.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `NotificationCenter`. Recommended: 1a.
2. A Popover from the bell, about 380px, scrolling inside; full width below 480px. Recommended: 2a.
3. Opening marks nothing; opening an item marks it read; Mark all as read. Recommended: 3a.
4. A counter up to 9, then "9+"; the bell's name carries the exact number. Recommended: 4a.
5. Newest first under day headings, times like Timeline. Recommended: 5a.
6. No All | Unread filter in this version. Recommended: 6a.
7. Each row is a link to its record: one sentence (the person first, in bold), the time, an unread dot; no
   per-row menu. Assumed.
8. About 20 items, then Show older; loading, error with Retry and "You're all caught up" are built in. Assumed.
9. New notifications update the counter and the bell's name; this piece shows no toast. Assumed.
10. Demos: the bell in the clinic app bar and in the AppShell demo; notifications point to tickets, orders and
    patients. Assumed.
11. Owner decision of 2026-12-04: an optional `unreadCount` carries the exact total when the list holds only a page; the bell's name and the "9+" counter use it, and without it they count the unread items passed in.
