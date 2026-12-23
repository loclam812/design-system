# Design graph: comment thread

## 1. Job

People working on one record (a ticket, a customer, an order, a patient) talk about it in place: they read what
colleagues wrote, in order, reply to a point, and add their own comment, so the discussion stays with the record
instead of in email or chat. Places:

- `apps/showcase/src/layouts/split-page.tsx`: the open ticket gets an "Internal discussion" card under its
  history (assumed).
- `apps/showcase/src/layouts/detail-page.tsx`: the customer's Activity tab gains a Comments card beside the
  timeline (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: care-team comments on the patient's
  Overview (assumed).

## 2. Existing pieces

- `Timeline`: fits partly. It shows notes in a sequence, but newest first, with no replies, no author face, no
  editing and no composer; its own rule says conversations with replies are not a timeline.
- `Textarea` in a `Field`: fits as the composer's input; it has no send action, no shortcut and no sending state.
- `Avatar`: fits for who wrote each comment.
- `DropdownMenu` and `AlertDialog`: fit for Edit and Delete on one's own comment, and the delete confirmation.
- `Card`: fits as the frame around the thread; one Card per comment is too heavy.
- `EmptyState`, `Skeleton`: fit for no comments yet and loading.

Timeline fits partly, so the first hard cell is "a new piece or Timeline notes".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 0, 1, about 10, hundreds | a ticket open for months |
| Replies | none, a few, many under one comment | "Show 4 more replies" |
| Content | one line, several paragraphs, a long unbroken URL, German length | a pasted log line |
| Author | me, a colleague, a deleted user | "Former member" |
| Time | just now, today, yesterday, older | three comments in one minute |
| My comment | rest, editing, edited, deleting, deleted with replies | "(edited)" |
| Composer | empty, typing, sending, send failed | network drops while sending |
| Data | loading, error, empty, more to load | "Show earlier comments" |
| Container width | wide, below 480px, 320px | the split view's detail pane |
| Input method | pointer, keyboard only, screen reader, touch | sending without a mouse |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | comments arrive | the latest comments, oldest first, the composer at the bottom |
| loading | the request fails | an inline error with Retry; the composer is hidden |
| loaded | no comments | EmptyState "No comments yet" above the composer |
| loaded, more exist | Show earlier comments | older comments load above; the reading position stays; if the button leaves, focus on the first comment |
| composer empty | type | Send becomes enabled |
| typing | Send, or ⌘/Ctrl + Enter | the comment appears at the bottom as "Sending…"; the composer clears |
| sending | the server confirms | the comment shows its time; focus stays in the composer |
| not sent | Retry | "Sending…" again; focus on that comment as the button leaves |
| sending | the server fails | the comment shows "Not sent" with Retry and Delete; the text is never lost |
| a comment | Reply | a reply composer opens under it, focused |
| reply composer | Esc or Cancel with no text | it closes; focus returns to Reply |
| reply composer | Esc or Cancel with text | "Discard reply?" AlertDialog first |
| my comment | ⋯ > Edit | the text becomes a Textarea in place with Save and Cancel |
| editing | Save | the comment shows the new text and "(edited)" |
| my comment | ⋯ > Delete | AlertDialog "Delete comment?"; on confirm the comment goes, or shows "Comment deleted" if it has replies |
| a comment with many replies | Show n more replies | the hidden replies appear in place; focus on the first of them |

## 5. Distinct states

### loaded, wide

```
Internal discussion                        Card
(LH) Lena Hahn · Today 14:05          ⋯    Avatar, time
     The refund needs the order number.
     Reply
     (JK) Jonas Keller · 14:20             reply, indented
          Asked the customer just now.
(ME) You · 15:02                      ⋯
     Thanks, I'll wait for it.
     Reply
┌────────────────────────────────────┐
│ Write a comment…                   │  Textarea
└────────────────────────────────────┘
⌘ Enter to send               [Send]   Button
```

### empty

```
No comments yet                        EmptyState
Start the discussion about this ticket.
[ Write a comment…              ]
                              [Send]
```

### loading

```
Skeleton ×3 (avatar + two lines), role=status "Loading comments"
```

### error

```
⚠ Could not load the comments. [Retry]  inline
```

### sending and not sent

```
(ME) You · Sending…
     Thanks, I'll wait for it.
(ME) You · Not sent  [Retry] [Delete]  danger text
     Second try at this.
```

### editing

```
(ME) You · 15:02
┌────────────────────────────────────┐
│ Thanks, I'll wait for it.|         │
└────────────────────────────────────┘
                      [Cancel] [Save]
```

### deleted with replies

```
Comment deleted                        muted, no menu
     (JK) Jonas Keller · 14:20
          Asked the customer just now.
```

### below 480px

```
(LH) Lena Hahn · 14:05            ⋯
The refund needs the order number.    body under the name
  (JK) Jonas Keller · 14:20           replies indent 12px
  Asked the customer just now.
```

Other combinations:
- hundreds of comments: same as loaded; the latest page shows, then Show earlier comments.
- long URL or log line: same as loaded; the text wraps anywhere, never widens the pane.
- dark mode, tenants: same as each state; tokens only.

## 6. Hard cells

### 1. A new piece or Timeline notes

Why hard: Timeline already shows notes, and a new piece costs a name.

- a. A `CommentThread`: comments oldest first with author, time, replies, edit and delete, and a composer.
  Cost: one more component.
- b. Timeline notes plus a Textarea below. Cost: newest first fights a conversation, no replies, no editing.

Recommendation: a.

### 2. Order and where the composer sits

Why hard: activity reads newest first; a conversation reads oldest first.

- a. Oldest first, the composer at the bottom; the latest page shows first, Show earlier comments above it.
- b. Newest first, the composer at the top. Cost: replies read upside down.

Recommendation: a.

### 3. Replies

Why hard: replies keep side topics together, but nesting eats a 320px pane.

- a. Flat: no replies; people quote. Cost: side topics interleave.
- b. One level: replies sit under a top comment, indented; after 2 replies, "Show n more replies".
- c. Unlimited nesting. Cost: unreadable below 480px.

Recommendation: b.

### 4. Mentions

Why hard: @mentions notify people, but a suggestion list inside a Textarea is a large piece on its own.

- a. Not in this version: plain text; links are clickable. A mention picker can follow as its own piece.
- b. @ opens a people list (Combobox inside the composer). Cost: caret positioning, a people source, notifications
  the library does not own.

Recommendation: a.

### 5. Editing and deleting one's own comment

Why hard: edits can change meaning after replies; deletes can orphan replies.

- a. ⋯ on my comments only: Edit in place (Save, Cancel) marks it "(edited)"; Delete asks first, and a comment
  with replies leaves "Comment deleted" so the replies keep their context.
- b. No editing; delete only. Cost: a typo stays forever.

Recommendation: a.

### 6. How time shows

Why hard: chat apps show "2 min ago", but Timeline chose absolute times.

- a. Like Timeline: "Today 14:05", "Yesterday 09:41", "12 Nov 14:05", in a `<time>`; no relative time.
- b. Relative ("2 min ago"). Cost: stale, translation, and two time styles on one page next to a Timeline.

Recommendation: a.

### 7. Sending

Why hard: waiting for the server feels slow; showing the comment at once risks losing it on failure.

- a. Show it at once as "Sending…", clear the composer; on failure it stays in the list as "Not sent" with Retry
  and Delete.
- b. Keep it in the composer with a busy Send until the server confirms. Cost: feels slow; people type twice.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-02: every recommendation and assumption below, as written.

1. A new `CommentThread`. Recommended: 1a.
2. Oldest first, composer at the bottom, Show earlier comments for older pages. Recommended: 2a.
3. One level of replies, collapsed after 2. Recommended: 3b.
4. No mentions in this version. Recommended: 4a.
5. Edit and Delete on one's own comments; "(edited)"; a deleted comment with replies leaves "Comment deleted".
   Recommended: 5a.
6. Absolute times like Timeline. Recommended: 6a.
7. Show a new comment at once as "Sending…"; on failure "Not sent" with Retry and Delete. Recommended: 7a.
8. The composer is a Textarea: Enter adds a line, ⌘/Ctrl + Enter sends, Send is disabled while empty. Assumed.
9. An Avatar per comment (people are the point here, unlike Timeline); the author's own comments say "You".
   Assumed.
10. Demos: the ticket's internal discussion, comments on the customer's Activity tab, care-team comments on the
    patient record. Assumed.
